const router = require("express").Router();
const { Cliente, Pedido } = require("../models");
const { auth, authorize } = require("../middleware/auth");
const { registrarLog } = require("../middleware/audit");
const { Op } = require("sequelize");

router.use(auth);

// GET /api/clientes
router.get("/", async (req, res) => {
  const { q } = req.query;
  const where = q ? { [Op.or]: [
    { nombreCompleto: { [Op.like]: `%${q}%` } },
    { numDocumento: { [Op.like]: `%${q}%` } },
  ]} : {};
  const clientes = await Cliente.findAll({ where, order: [["nombreCompleto", "ASC"]] });
  res.json(clientes);
});

// GET /api/clientes/:id
router.get("/:id", async (req, res) => {
  const cliente = await Cliente.findByPk(req.params.id, { include: [{ model: Pedido, order: [["fecha", "DESC"]] }] });
  if (!cliente) return res.status(404).json({ error: "Cliente no encontrado" });
  res.json(cliente);
});

// POST /api/clientes
router.post("/", authorize("ADMIN", "VENDEDOR"), async (req, res) => {
  try {
    const cliente = await Cliente.create(req.body);
    await registrarLog(req.user.id, "CREAR", "Cliente", cliente.id, null, req.body);
    res.status(201).json(cliente);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// PUT /api/clientes/:id
router.put("/:id", authorize("ADMIN", "VENDEDOR"), async (req, res) => {
  try {
    const cliente = await Cliente.findByPk(req.params.id);
    if (!cliente) return res.status(404).json({ error: "Cliente no encontrado" });
    const prev = cliente.toJSON();
    await cliente.update(req.body);
    await registrarLog(req.user.id, "ACTUALIZAR", "Cliente", cliente.id, prev, req.body);
    res.json(cliente);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

module.exports = router;
