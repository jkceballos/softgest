const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

/* ========== USUARIO ========== */
const Usuario = sequelize.define("Usuario", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre: { type: DataTypes.STRING(100), allowNull: false },
  apellido: { type: DataTypes.STRING(100), allowNull: false },
  correo: { type: DataTypes.STRING(150), allowNull: false, unique: true },
  contrasena: { type: DataTypes.STRING(255), allowNull: false },
  rol: { type: DataTypes.ENUM("ADMIN", "VENDEDOR", "BODEGUERO", "DOMICILIARIO"), allowNull: false },
  estado: { type: DataTypes.BOOLEAN, defaultValue: true },
}, { tableName: "usuarios", timestamps: true });

/* ========== CLIENTE ========== */
const Cliente = sequelize.define("Cliente", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  tipoDocumento: { type: DataTypes.STRING(10), allowNull: false },
  numDocumento: { type: DataTypes.STRING(20), allowNull: false, unique: true },
  nombreCompleto: { type: DataTypes.STRING(200), allowNull: false },
  direccion: { type: DataTypes.STRING(300), allowNull: false },
  telefono: { type: DataTypes.STRING(15) },
  correo: { type: DataTypes.STRING(150) },
  categoria: { type: DataTypes.ENUM("PERSONA_NATURAL", "EMPRESA"), defaultValue: "PERSONA_NATURAL" },
  estado: { type: DataTypes.BOOLEAN, defaultValue: true },
}, { tableName: "clientes", timestamps: true });

/* ========== CATEGORIA ========== */
const Categoria = sequelize.define("Categoria", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre: { type: DataTypes.STRING(100), allowNull: false, unique: true },
  descripcion: { type: DataTypes.TEXT },
  estado: { type: DataTypes.BOOLEAN, defaultValue: true },
}, { tableName: "categorias", timestamps: true });

/* ========== PRODUCTO ========== */
const Producto = sequelize.define("Producto", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  codigo: { type: DataTypes.STRING(20), allowNull: false, unique: true },
  nombre: { type: DataTypes.STRING(150), allowNull: false },
  descripcion: { type: DataTypes.TEXT },
  precioUnitario: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
  stockActual: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  stockMinimo: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 5 },
  estado: { type: DataTypes.BOOLEAN, defaultValue: true },
}, { tableName: "productos", timestamps: true });

/* ========== PEDIDO ========== */
const Pedido = sequelize.define("Pedido", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  codigoPedido: { type: DataTypes.STRING(25), allowNull: false, unique: true },
  fecha: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  observaciones: { type: DataTypes.TEXT },
  subtotal: { type: DataTypes.DECIMAL(14, 2), defaultValue: 0 },
  total: { type: DataTypes.DECIMAL(14, 2), defaultValue: 0 },
  estado: {
    type: DataTypes.ENUM("PENDIENTE", "CONFIRMADO", "EN_PREPARACION", "DESPACHADO", "ENTREGADO", "DEVUELTO", "CANCELADO"),
    defaultValue: "PENDIENTE",
  },
}, { tableName: "pedidos", timestamps: true });

/* ========== DETALLE PEDIDO ========== */
const DetallePedido = sequelize.define("DetallePedido", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  cantidad: { type: DataTypes.INTEGER, allowNull: false },
  precioUnitario: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
  subtotal: { type: DataTypes.DECIMAL(14, 2), allowNull: false },
}, { tableName: "detalle_pedidos", timestamps: false });

/* ========== ENTREGA ========== */
const Entrega = sequelize.define("Entrega", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  fechaAsignacion: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  fechaEntrega: { type: DataTypes.DATE },
  estado: { type: DataTypes.ENUM("ASIGNADA", "EN_CAMINO", "ENTREGADA", "FALLIDA"), defaultValue: "ASIGNADA" },
  observaciones: { type: DataTypes.TEXT },
}, { tableName: "entregas", timestamps: true });

/* ========== DEVOLUCION ========== */
const Devolucion = sequelize.define("Devolucion", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  fecha: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  motivo: { type: DataTypes.TEXT, allowNull: false },
  tipo: { type: DataTypes.ENUM("PARCIAL", "TOTAL"), allowNull: false },
  estado: { type: DataTypes.STRING(20), defaultValue: "REGISTRADA" },
}, { tableName: "devoluciones", timestamps: true });

/* ========== DETALLE DEVOLUCION ========== */
const DetalleDevolucion = sequelize.define("DetalleDevolucion", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  cantidad: { type: DataTypes.INTEGER, allowNull: false },
  motivo: { type: DataTypes.TEXT },
}, { tableName: "detalle_devoluciones", timestamps: false });

/* ========== MOVIMIENTO INVENTARIO ========== */
const MovimientoInventario = sequelize.define("MovimientoInventario", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  tipo: { type: DataTypes.ENUM("ENTRADA", "SALIDA", "AJUSTE"), allowNull: false },
  cantidad: { type: DataTypes.INTEGER, allowNull: false },
  motivo: { type: DataTypes.TEXT },
  fecha: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, { tableName: "movimientos_inventario", timestamps: false });

/* ========== LOG AUDITORIA ========== */
const LogAuditoria = sequelize.define("LogAuditoria", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  accion: { type: DataTypes.STRING(50), allowNull: false },
  entidad: { type: DataTypes.STRING(50) },
  idEntidad: { type: DataTypes.INTEGER },
  datosAnteriores: { type: DataTypes.TEXT },
  datosNuevos: { type: DataTypes.TEXT },
  fecha: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, { tableName: "log_auditoria", timestamps: false });

/* ========== ESTADO PEDIDO HISTORIAL ========== */
const EstadoPedidoHistorial = sequelize.define("EstadoPedidoHistorial", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  estadoAnterior: { type: DataTypes.STRING(20) },
  estadoNuevo: { type: DataTypes.STRING(20), allowNull: false },
  observaciones: { type: DataTypes.TEXT },
  fecha: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, { tableName: "estado_pedido_historial", timestamps: false });

/* ========== RELACIONES ========== */
// Producto → Categoria
Categoria.hasMany(Producto, { foreignKey: "categoriaId" });
Producto.belongsTo(Categoria, { foreignKey: "categoriaId" });

// Pedido → Cliente
Cliente.hasMany(Pedido, { foreignKey: "clienteId" });
Pedido.belongsTo(Cliente, { foreignKey: "clienteId" });

// Pedido → Usuario (vendedor)
Usuario.hasMany(Pedido, { foreignKey: "vendedorId", as: "pedidosVendedor" });
Pedido.belongsTo(Usuario, { foreignKey: "vendedorId", as: "vendedor" });

// DetallePedido → Pedido
Pedido.hasMany(DetallePedido, { foreignKey: "pedidoId", as: "detalles" });
DetallePedido.belongsTo(Pedido, { foreignKey: "pedidoId" });

// DetallePedido → Producto
Producto.hasMany(DetallePedido, { foreignKey: "productoId" });
DetallePedido.belongsTo(Producto, { foreignKey: "productoId" });

// Entrega → Pedido
Pedido.hasOne(Entrega, { foreignKey: "pedidoId", as: "entrega" });
Entrega.belongsTo(Pedido, { foreignKey: "pedidoId" });

// Entrega → Usuario (domiciliario)
Usuario.hasMany(Entrega, { foreignKey: "domiciliarioId", as: "entregas" });
Entrega.belongsTo(Usuario, { foreignKey: "domiciliarioId", as: "domiciliario" });

// Devolucion → Pedido
Pedido.hasMany(Devolucion, { foreignKey: "pedidoId", as: "devoluciones" });
Devolucion.belongsTo(Pedido, { foreignKey: "pedidoId" });

// DetalleDevolucion → Devolucion
Devolucion.hasMany(DetalleDevolucion, { foreignKey: "devolucionId", as: "detalles" });
DetalleDevolucion.belongsTo(Devolucion, { foreignKey: "devolucionId" });

// DetalleDevolucion → Producto
Producto.hasMany(DetalleDevolucion, { foreignKey: "productoId" });
DetalleDevolucion.belongsTo(Producto, { foreignKey: "productoId" });

// MovimientoInventario → Producto, Usuario
Producto.hasMany(MovimientoInventario, { foreignKey: "productoId" });
MovimientoInventario.belongsTo(Producto, { foreignKey: "productoId" });
Usuario.hasMany(MovimientoInventario, { foreignKey: "usuarioId" });
MovimientoInventario.belongsTo(Usuario, { foreignKey: "usuarioId" });

// LogAuditoria → Usuario
Usuario.hasMany(LogAuditoria, { foreignKey: "usuarioId" });
LogAuditoria.belongsTo(Usuario, { foreignKey: "usuarioId" });

// EstadoPedidoHistorial → Pedido, Usuario
Pedido.hasMany(EstadoPedidoHistorial, { foreignKey: "pedidoId", as: "historialEstados" });
EstadoPedidoHistorial.belongsTo(Pedido, { foreignKey: "pedidoId" });
Usuario.hasMany(EstadoPedidoHistorial, { foreignKey: "usuarioId" });
EstadoPedidoHistorial.belongsTo(Usuario, { foreignKey: "usuarioId" });

module.exports = {
  sequelize, Usuario, Cliente, Categoria, Producto,
  Pedido, DetallePedido, Entrega, Devolucion, DetalleDevolucion,
  MovimientoInventario, LogAuditoria, EstadoPedidoHistorial,
};
