const router = require("express").Router();
const { Producto, Categoria, MovimientoInventario } = require("../models");
const { auth, authorize } = require("../middleware/auth");
const { registrarLog } = require("../middleware/audit");
const { Op } = require("sequelize");

router.use(auth);

/* ===== CATEGORIAS ===== */
router.get("/categorias", async (_req, res) => {
  res.json(await Categoria.findAll({ order: [["nombre", "ASC"]] }));
});

router.post("/categorias", authorize("ADMIN", "BODEGUERO"), async (req, res) => {
  try {
    const cat = await Categoria.create(req.body);
    res.status(201).json(cat);
  } catch (e) { res.status(400).json({ error: e.message }); }
});

/* ===== PRODUCTOS ===== */
router.get("/", async (req, res) => {
  const { q, alerta } = req.query;
  const where = {};
  if (q) where[Op.or] = [{ nombre: { [Op.like]: `%${q}%` } }, { codigo: { [Op.like]: `%${q}%` } }];
  const productos = await Producto.findAll({ where, include: [Categoria], order: [["nombre", "ASC"]] });
  const result = alerta === "true"
    ? productos.filter(p => p.stockActual <= p.stockMinimo)
    : productos;
  res.json(result);
});

router.get("/:id", async (req, res) => {
  const producto = await Producto.findByPk(req.params.id, { include: [Categoria] });
  if (!producto) return res.status(404).json({ error: "Producto no encontrado" });
  res.json(producto);
});

router.get("/:id/movimientos", async (req, res) => {
  const movs = await MovimientoInventario.findAll({
    where: { productoId: req.params.id },
    order: [["fecha", "DESC"]],
    limit: 50,
  });
  res.json(movs);
});

router.post("/", authorize("ADMIN", "BODEGUERO"), async (req, res) => {
  try {
    const producto = await Producto.create(req.body);
    await registrarLog(req.user.id, "CREAR", "Producto", producto.id, null, req.body);
    res.status(201).json(producto);
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.put("/:id", authorize("ADMIN", "BODEGUERO"), async (req, res) => {
  try {
    const producto = await Producto.findByPk(req.params.id);
    if (!producto) return res.status(404).json({ error: "Producto no encontrado" });
    const prev = producto.toJSON();
    await producto.update(req.body);
    await registrarLog(req.user.id, "ACTUALIZAR", "Producto", producto.id, prev, req.body);
    res.json(producto);
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// POST /api/productos/:id/ajuste – Ajuste manual de inventario
router.post("/:id/ajuste", authorize("ADMIN", "BODEGUERO"), async (req, res) => {
  try {
    const producto = await Producto.findByPk(req.params.id);
    if (!producto) return res.status(404).json({ error: "Producto no encontrado" });
    const { tipo, cantidad, motivo } = req.body;
    const prev = producto.stockActual;
    if (tipo === "ENTRADA") producto.stockActual += cantidad;
    else if (tipo === "SALIDA") producto.stockActual = Math.max(0, producto.stockActual - cantidad);
    else producto.stockActual = cantidad; // AJUSTE directo
    await producto.save();
    await MovimientoInventario.create({ productoId: producto.id, tipo, cantidad, motivo, usuarioId: req.user.id });
    await registrarLog(req.user.id, "AJUSTE_INVENTARIO", "Producto", producto.id, { stockAnterior: prev }, { stockNuevo: producto.stockActual, tipo, motivo });
    res.json({ message: "Inventario actualizado", stockAnterior: prev, stockActual: producto.stockActual });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

module.exports = router;
