const router = require("express").Router();
const bcrypt = require("bcryptjs");
const { Usuario } = require("../models");
const { auth, authorize } = require("../middleware/auth");
const { registrarLog } = require("../middleware/audit");

router.use(auth);

// GET /api/usuarios
router.get("/", authorize("ADMIN"), async (req, res) => {
  const usuarios = await Usuario.findAll({ attributes: { exclude: ["contrasena"] }, order: [["createdAt", "DESC"]] });
  res.json(usuarios);
});

// GET /api/usuarios/domiciliarios
router.get("/domiciliarios", async (req, res) => {
  const list = await Usuario.findAll({ where: { rol: "DOMICILIARIO", estado: true }, attributes: ["id", "nombre", "apellido"] });
  res.json(list);
});

// POST /api/usuarios
router.post("/", authorize("ADMIN"), async (req, res) => {
  try {
    const { nombre, apellido, correo, contrasena, rol } = req.body;
    const hash = await bcrypt.hash(contrasena, 10);
    const user = await Usuario.create({ nombre, apellido, correo, contrasena: hash, rol });
    await registrarLog(req.user.id, "CREAR", "Usuario", user.id, null, { nombre, correo, rol });
    const { contrasena: _, ...data } = user.toJSON();
    res.status(201).json(data);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// PUT /api/usuarios/:id
router.put("/:id", authorize("ADMIN"), async (req, res) => {
  try {
    const user = await Usuario.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: "Usuario no encontrado" });
    const prev = user.toJSON();
    const { nombre, apellido, correo, rol, estado, contrasena } = req.body;
    const updates = { nombre, apellido, correo, rol, estado };
    if (contrasena) updates.contrasena = await bcrypt.hash(contrasena, 10);
    await user.update(updates);
    await registrarLog(req.user.id, "ACTUALIZAR", "Usuario", user.id, prev, updates);
    const { contrasena: _, ...data } = user.toJSON();
    res.json(data);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

module.exports = router;
