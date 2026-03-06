const router = require("express").Router();
const { Pedido, DetallePedido, Producto, Cliente, Usuario, Entrega, Devolucion, DetalleDevolucion, EstadoPedidoHistorial, MovimientoInventario, sequelize } = require("../models");
const { auth, authorize } = require("../middleware/auth");
const { registrarLog } = require("../middleware/audit");
const { Op } = require("sequelize");

router.use(auth);

// Helper: generar código único PED-YYYYMMDD-XXX
async function generarCodigo() {
  const hoy = new Date();
  const fecha = hoy.toISOString().slice(0, 10).replace(/-/g, "");
  const count = await Pedido.count({ where: { codigoPedido: { [Op.like]: `PED-${fecha}-%` } } });
  return `PED-${fecha}-${String(count + 1).padStart(3, "0")}`;
}

// GET /api/pedidos
router.get("/", async (req, res) => {
  const { estado, clienteId, desde, hasta } = req.query;
  const where = {};
  if (estado) where.estado = estado;
  if (clienteId) where.clienteId = clienteId;
  if (desde || hasta) {
    where.fecha = {};
    if (desde) where.fecha[Op.gte] = new Date(desde);
    if (hasta) where.fecha[Op.lte] = new Date(hasta + "T23:59:59");
  }

  // Filtrar por rol
  if (req.user.rol === "VENDEDOR") where.vendedorId = req.user.id;
  if (req.user.rol === "DOMICILIARIO") {
    const entregas = await Entrega.findAll({ where: { domiciliarioId: req.user.id }, attributes: ["pedidoId"] });
    where.id = { [Op.in]: entregas.map(e => e.pedidoId) };
  }

  const pedidos = await Pedido.findAll({
    where,
    include: [
      { model: Cliente, attributes: ["id", "nombreCompleto", "telefono", "direccion"] },
      { model: Usuario, as: "vendedor", attributes: ["id", "nombre", "apellido"] },
      { model: Entrega, as: "entrega", include: [{ model: Usuario, as: "domiciliario", attributes: ["id", "nombre", "apellido"] }] },
    ],
    order: [["fecha", "DESC"]],
  });
  res.json(pedidos);
});

// GET /api/pedidos/:id
router.get("/:id", async (req, res) => {
  const pedido = await Pedido.findByPk(req.params.id, {
    include: [
      { model: Cliente },
      { model: Usuario, as: "vendedor", attributes: ["id", "nombre", "apellido"] },
      { model: DetallePedido, as: "detalles", include: [{ model: Producto, attributes: ["id", "codigo", "nombre"] }] },
      { model: Entrega, as: "entrega", include: [{ model: Usuario, as: "domiciliario", attributes: ["id", "nombre", "apellido"] }] },
      { model: Devolucion, as: "devoluciones", include: [{ model: DetalleDevolucion, as: "detalles", include: [Producto] }] },
      { model: EstadoPedidoHistorial, as: "historialEstados", order: [["fecha", "DESC"]] },
    ],
  });
  if (!pedido) return res.status(404).json({ error: "Pedido no encontrado" });
  res.json(pedido);
});

// POST /api/pedidos – Crear pedido
router.post("/", authorize("ADMIN", "VENDEDOR"), async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { clienteId, observaciones, items } = req.body;
    if (!items || !items.length) throw new Error("El pedido debe tener al menos un producto");

    // Validar stock
    let total = 0;
    const detalles = [];
    for (const item of items) {
      const prod = await Producto.findByPk(item.productoId, { transaction: t });
      if (!prod) throw new Error(`Producto ${item.productoId} no encontrado`);
      if (prod.stockActual < item.cantidad) throw new Error(`Stock insuficiente para "${prod.nombre}". Disponible: ${prod.stockActual}`);
      const sub = parseFloat(prod.precioUnitario) * item.cantidad;
      total += sub;
      detalles.push({ productoId: prod.id, cantidad: item.cantidad, precioUnitario: prod.precioUnitario, subtotal: sub });
    }

    const codigoPedido = await generarCodigo();
    const pedido = await Pedido.create({ codigoPedido, clienteId, vendedorId: req.user.id, observaciones, subtotal: total, total, estado: "PENDIENTE" }, { transaction: t });

    for (const d of detalles) {
      await DetallePedido.create({ pedidoId: pedido.id, ...d }, { transaction: t });
      // Descontar stock
      await Producto.decrement("stockActual", { by: d.cantidad, where: { id: d.productoId }, transaction: t });
      await MovimientoInventario.create({ productoId: d.productoId, tipo: "SALIDA", cantidad: d.cantidad, motivo: `Pedido ${codigoPedido}`, usuarioId: req.user.id }, { transaction: t });
    }

    await EstadoPedidoHistorial.create({ pedidoId: pedido.id, estadoAnterior: null, estadoNuevo: "PENDIENTE", usuarioId: req.user.id }, { transaction: t });
    await registrarLog(req.user.id, "CREAR", "Pedido", pedido.id, null, { codigoPedido, clienteId, total });
    await t.commit();

    const result = await Pedido.findByPk(pedido.id, {
      include: [
        { model: Cliente, attributes: ["id", "nombreCompleto"] },
        { model: DetallePedido, as: "detalles", include: [{ model: Producto, attributes: ["id", "codigo", "nombre"] }] },
      ],
    });
    res.status(201).json(result);
  } catch (e) {
    await t.rollback();
    res.status(400).json({ error: e.message });
  }
});

// PUT /api/pedidos/:id/estado – Cambiar estado
router.put("/:id/estado", async (req, res) => {
  try {
    const pedido = await Pedido.findByPk(req.params.id);
    if (!pedido) return res.status(404).json({ error: "Pedido no encontrado" });
    const prev = pedido.estado;
    const { estado, observaciones } = req.body;

    // Validar transiciones permitidas
    const transiciones = {
      PENDIENTE: ["CONFIRMADO", "CANCELADO"],
      CONFIRMADO: ["EN_PREPARACION", "CANCELADO"],
      EN_PREPARACION: ["DESPACHADO", "CANCELADO"],
      DESPACHADO: ["ENTREGADO", "DEVUELTO"],
      ENTREGADO: ["DEVUELTO"],
    };
    if (!transiciones[prev] || !transiciones[prev].includes(estado)) {
      return res.status(400).json({ error: `Transición no permitida: ${prev} → ${estado}` });
    }

    // Si se cancela, devolver stock
    if (estado === "CANCELADO") {
      const detalles = await DetallePedido.findAll({ where: { pedidoId: pedido.id } });
      for (const d of detalles) {
        await Producto.increment("stockActual", { by: d.cantidad, where: { id: d.productoId } });
        await MovimientoInventario.create({ productoId: d.productoId, tipo: "ENTRADA", cantidad: d.cantidad, motivo: `Cancelación pedido ${pedido.codigoPedido}`, usuarioId: req.user.id });
      }
    }

    await pedido.update({ estado });
    await EstadoPedidoHistorial.create({ pedidoId: pedido.id, estadoAnterior: prev, estadoNuevo: estado, usuarioId: req.user.id, observaciones });
    await registrarLog(req.user.id, "CAMBIO_ESTADO", "Pedido", pedido.id, { estado: prev }, { estado });
    res.json(pedido);
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// POST /api/pedidos/:id/asignar – Asignar domiciliario
router.post("/:id/asignar", authorize("ADMIN", "VENDEDOR"), async (req, res) => {
  try {
    const pedido = await Pedido.findByPk(req.params.id);
    if (!pedido || !["CONFIRMADO", "EN_PREPARACION"].includes(pedido.estado)) {
      return res.status(400).json({ error: "El pedido debe estar confirmado o en preparación" });
    }
    const { domiciliarioId } = req.body;
    const entrega = await Entrega.create({ pedidoId: pedido.id, domiciliarioId });
    await pedido.update({ estado: "DESPACHADO" });
    await EstadoPedidoHistorial.create({ pedidoId: pedido.id, estadoAnterior: pedido.estado, estadoNuevo: "DESPACHADO", usuarioId: req.user.id });
    await registrarLog(req.user.id, "ASIGNAR_DOMICILIARIO", "Pedido", pedido.id, null, { domiciliarioId });
    res.json(entrega);
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// PUT /api/pedidos/:id/entrega – Registrar entrega
router.put("/:id/entrega", authorize("DOMICILIARIO", "ADMIN"), async (req, res) => {
  try {
    const entrega = await Entrega.findOne({ where: { pedidoId: req.params.id } });
    if (!entrega) return res.status(404).json({ error: "Entrega no encontrada" });
    const { estado, observaciones } = req.body;
    await entrega.update({ estado, observaciones, fechaEntrega: estado === "ENTREGADA" ? new Date() : null });

    if (estado === "ENTREGADA") {
      const pedido = await Pedido.findByPk(req.params.id);
      await pedido.update({ estado: "ENTREGADO" });
      await EstadoPedidoHistorial.create({ pedidoId: pedido.id, estadoAnterior: "DESPACHADO", estadoNuevo: "ENTREGADO", usuarioId: req.user.id, observaciones });
    }
    await registrarLog(req.user.id, "REGISTRAR_ENTREGA", "Entrega", entrega.id, null, { estado, observaciones });
    res.json(entrega);
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// POST /api/pedidos/:id/devolucion
router.post("/:id/devolucion", authorize("ADMIN", "VENDEDOR", "BODEGUERO"), async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { motivo, tipo, items } = req.body;
    const pedido = await Pedido.findByPk(req.params.id);
    if (!pedido) throw new Error("Pedido no encontrado");

    const devolucion = await Devolucion.create({ pedidoId: pedido.id, motivo, tipo }, { transaction: t });
    for (const item of items) {
      await DetalleDevolucion.create({ devolucionId: devolucion.id, productoId: item.productoId, cantidad: item.cantidad, motivo: item.motivo }, { transaction: t });
      await Producto.increment("stockActual", { by: item.cantidad, where: { id: item.productoId }, transaction: t });
      await MovimientoInventario.create({ productoId: item.productoId, tipo: "ENTRADA", cantidad: item.cantidad, motivo: `Devolución pedido ${pedido.codigoPedido}`, usuarioId: req.user.id }, { transaction: t });
    }
    if (tipo === "TOTAL") await pedido.update({ estado: "DEVUELTO" }, { transaction: t });
    await registrarLog(req.user.id, "REGISTRAR_DEVOLUCION", "Pedido", pedido.id, null, { motivo, tipo });
    await t.commit();
    res.status(201).json(devolucion);
  } catch (e) { await t.rollback(); res.status(400).json({ error: e.message }); }
});

module.exports = router;
