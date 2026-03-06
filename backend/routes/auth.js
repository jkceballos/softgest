const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { Usuario } = require("../models");
const { auth } = require("../middleware/auth");
const { registrarLog } = require("../middleware/audit");

// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { correo, contrasena } = req.body;
    const user = await Usuario.findOne({ where: { correo } });
    if (!user || !user.estado) return res.status(401).json({ error: "Credenciales inválidas" });

    const valid = await bcrypt.compare(contrasena, user.contrasena);
    if (!valid) return res.status(401).json({ error: "Credenciales inválidas" });

    const token = jwt.sign(
      { id: user.id, nombre: user.nombre, apellido: user.apellido, correo: user.correo, rol: user.rol },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    await registrarLog(user.id, "LOGIN", "Usuario", user.id, null, null);

    res.json({
      token,
      user: { id: user.id, nombre: user.nombre, apellido: user.apellido, correo: user.correo, rol: user.rol },
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// GET /api/auth/me
router.get("/me", auth, async (req, res) => {
  const user = await Usuario.findByPk(req.user.id, { attributes: { exclude: ["contrasena"] } });
  res.json(user);
});

module.exports = router;
