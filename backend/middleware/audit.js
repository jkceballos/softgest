const { LogAuditoria } = require("../models");

async function registrarLog(usuarioId, accion, entidad, idEntidad, datosAnteriores, datosNuevos) {
  try {
    await LogAuditoria.create({
      usuarioId,
      accion,
      entidad,
      idEntidad,
      datosAnteriores: datosAnteriores ? JSON.stringify(datosAnteriores) : null,
      datosNuevos: datosNuevos ? JSON.stringify(datosNuevos) : null,
    });
  } catch (e) {
    console.error("Error registrando log:", e.message);
  }
}

module.exports = { registrarLog };
