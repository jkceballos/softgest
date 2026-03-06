const router = require("express").Router();
const { Pedido, DetallePedido, Producto, Cliente, Usuario, LogAuditoria, sequelize } = require("../models");
const { auth, authorize } = require("../middleware/auth");
const { Op } = require("sequelize");

router.use(auth);
router.use(authorize("ADMIN"));

// GET /api/reportes/ventas?desde=&hasta=
router.get("/ventas", async (req, res) => {
  try {
    const { desde, hasta } = req.query;
    const where = { estado: { [Op.notIn]: ["CANCELADO"] } };
    if (desde) where.fecha = { ...where.fecha, [Op.gte]: new Date(desde) };
    if (hasta) where.fecha = { ...where.fecha, [Op.lte]: new Date(hasta + "T23:59:59") };

    const pedidos = await Pedido.findAll({
      where,
      include: [
        { model: Cliente, attributes: ["nombreCompleto"] },
        { model: Usuario, as: "vendedor", attributes: ["nombre", "apellido"] },
        { model: DetallePedido, as: "detalles", include: [{ model: Producto, attributes: ["nombre", "codigo"] }] },
      ],
      order: [["fecha", "DESC"]],
    });

    const totalVentas = pedidos.reduce((sum, p) => sum + parseFloat(p.total || 0), 0);
    const totalPedidos = pedidos.length;

    // Ventas por vendedor
    const porVendedor = {};
    pedidos.forEach(p => {
      const key = p.vendedor ? `${p.vendedor.nombre} ${p.vendedor.apellido}` : "N/A";
      if (!porVendedor[key]) porVendedor[key] = { cantidad: 0, total: 0 };
      porVendedor[key].cantidad++;
      porVendedor[key].total += parseFloat(p.total || 0);
    });

    res.json({ totalVentas, totalPedidos, porVendedor, pedidos });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET /api/reportes/productos-top?limite=10&desde=&hasta=
router.get("/productos-top", async (req, res) => {
  try {
    const { limite = 10, desde, hasta } = req.query;
    const whereP = { estado: { [Op.notIn]: ["CANCELADO"] } };
    if (desde) whereP.fecha = { ...whereP.fecha, [Op.gte]: new Date(desde) };
    if (hasta) whereP.fecha = { ...whereP.fecha, [Op.lte]: new Date(hasta + "T23:59:59") };

    const pedidoIds = (await Pedido.findAll({ where: whereP, attributes: ["id"] })).map(p => p.id);

    const detalles = await DetallePedido.findAll({
      where: { pedidoId: { [Op.in]: pedidoIds } },
      attributes: [
        "productoId",
        [sequelize.fn("SUM", sequelize.col("cantidad")), "totalCantidad"],
        [sequelize.fn("SUM", sequelize.col("subtotal")), "totalVentas"],
      ],
      include: [{ model: Producto, attributes: ["codigo", "nombre"] }],
      group: ["productoId"],
      order: [[sequelize.fn("SUM", sequelize.col("cantidad")), "DESC"]],
      limit: parseInt(limite),
    });

    res.json(detalles);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET /api/reportes/inventario
router.get("/inventario", async (req, res) => {
  const productos = await Producto.findAll({
    attributes: ["id", "codigo", "nombre", "stockActual", "stockMinimo", "precioUnitario"],
    order: [["stockActual", "ASC"]],
  });
  const criticos = productos.filter(p => p.stockActual <= p.stockMinimo);
  res.json({ total: productos.length, criticos: criticos.length, productos, productosCriticos: criticos });
});

// GET /api/reportes/dashboard
router.get("/dashboard", async (req, res) => {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const totalClientes = await Cliente.count({ where: { estado: true } });
  const totalProductos = await Producto.count({ where: { estado: true } });
  const productosCriticos = await Producto.count({ where: sequelize.where(sequelize.col("stockActual"), Op.lte, sequelize.col("stockMinimo")) });
  const pedidosHoy = await Pedido.count({ where: { fecha: { [Op.gte]: hoy } } });
  const ventasHoy = (await Pedido.sum("total", { where: { fecha: { [Op.gte]: hoy }, estado: { [Op.notIn]: ["CANCELADO"] } } })) || 0;
  const pedidosPendientes = await Pedido.count({ where: { estado: { [Op.in]: ["PENDIENTE", "CONFIRMADO", "EN_PREPARACION"] } } });
  const pedidosDespachados = await Pedido.count({ where: { estado: "DESPACHADO" } });

  res.json({ totalClientes, totalProductos, productosCriticos, pedidosHoy, ventasHoy, pedidosPendientes, pedidosDespachados });
});

// GET /api/reportes/log?limite=100
router.get("/log", async (req, res) => {
  const { limite = 100 } = req.query;
  const logs = await LogAuditoria.findAll({
    include: [{ model: Usuario, attributes: ["nombre", "apellido", "rol"] }],
    order: [["fecha", "DESC"]],
    limit: parseInt(limite),
  });
  res.json(logs);
});

module.exports = router;
