const bcrypt = require("bcryptjs");
const { sequelize, Usuario, Cliente, Categoria, Producto } = require("../models");

async function seed() {
  await sequelize.sync({ force: true });
  console.log("✅ Base de datos creada");

  // Usuarios
  const hash = await bcrypt.hash("123456", 10);
  await Usuario.bulkCreate([
    { nombre: "Juan", apellido: "Martínez", correo: "admin@softgest.com", contrasena: hash, rol: "ADMIN" },
    { nombre: "Ana", apellido: "García", correo: "vendedor1@softgest.com", contrasena: hash, rol: "VENDEDOR" },
    { nombre: "Carlos", apellido: "López", correo: "vendedor2@softgest.com", contrasena: hash, rol: "VENDEDOR" },
    { nombre: "Pedro", apellido: "Ruiz", correo: "bodeguero@softgest.com", contrasena: hash, rol: "BODEGUERO" },
    { nombre: "María", apellido: "Torres", correo: "domiciliario1@softgest.com", contrasena: hash, rol: "DOMICILIARIO" },
    { nombre: "Luis", apellido: "Ramírez", correo: "domiciliario2@softgest.com", contrasena: hash, rol: "DOMICILIARIO" },
  ]);
  console.log("✅ Usuarios creados");

  // Clientes
  await Cliente.bulkCreate([
    { tipoDocumento: "CC", numDocumento: "10234567", nombreCompleto: "Oficina Creativa SAS", direccion: "Cra 15 #45-20 Ofic 301", telefono: "3001234567", correo: "contacto@oficinacreativa.com", categoria: "EMPRESA" },
    { tipoDocumento: "CC", numDocumento: "52789012", nombreCompleto: "Laura Sánchez", direccion: "Calle 72 #12-34 Apto 502", telefono: "3109876543", correo: "laura.sanchez@gmail.com", categoria: "PERSONA_NATURAL" },
    { tipoDocumento: "CC", numDocumento: "80345678", nombreCompleto: "Roberto Díaz", direccion: "Av. Boyacá #68-15", telefono: "3204567890", correo: "roberto.diaz@outlook.com", categoria: "PERSONA_NATURAL" },
    { tipoDocumento: "NIT", numDocumento: "900123456", nombreCompleto: "Papelería El Estudiante", direccion: "Cra 7 #23-45 Local 2", telefono: "6012345678", correo: "info@elestudiante.co", categoria: "EMPRESA" },
    { tipoDocumento: "CC", numDocumento: "39876543", nombreCompleto: "Camila Herrera", direccion: "Calle 100 #19-56", telefono: "3156789012", correo: "camila.h@gmail.com", categoria: "PERSONA_NATURAL" },
    { tipoDocumento: "CC", numDocumento: "1098765432", nombreCompleto: "Andrés Morales", direccion: "Trans 30 #50-12", telefono: "3187654321", correo: "andres.morales@hotmail.com", categoria: "PERSONA_NATURAL" },
  ]);
  console.log("✅ Clientes creados");

  // Categorías
  const [papeleria, tecnologia, escolar] = await Promise.all([
    Categoria.create({ nombre: "Papelería", descripcion: "Artículos de oficina y papelería general" }),
    Categoria.create({ nombre: "Tecnología", descripcion: "Insumos y accesorios tecnológicos básicos" }),
    Categoria.create({ nombre: "Escolar", descripcion: "Útiles escolares y materiales educativos" }),
  ]);
  console.log("✅ Categorías creadas");

  // Productos
  await Producto.bulkCreate([
    { codigo: "PAP-001", nombre: "Resma papel carta", descripcion: "Resma 500 hojas papel bond carta 75g", categoriaId: papeleria.id, precioUnitario: 12500, stockActual: 150, stockMinimo: 20 },
    { codigo: "PAP-002", nombre: "Resma papel oficio", descripcion: "Resma 500 hojas papel bond oficio 75g", categoriaId: papeleria.id, precioUnitario: 14000, stockActual: 80, stockMinimo: 15 },
    { codigo: "PAP-003", nombre: "Carpeta legajadora", descripcion: "Carpeta tipo legajador oficio", categoriaId: papeleria.id, precioUnitario: 3200, stockActual: 200, stockMinimo: 30 },
    { codigo: "PAP-004", nombre: "Sobre manila carta", descripcion: "Paquete x 10 sobres manila carta", categoriaId: papeleria.id, precioUnitario: 4500, stockActual: 50, stockMinimo: 10 },
    { codigo: "PAP-005", nombre: "Cinta pegante grande", descripcion: "Cinta transparente 48mm x 40m", categoriaId: papeleria.id, precioUnitario: 5800, stockActual: 60, stockMinimo: 10 },
    { codigo: "TEC-001", nombre: "Mouse inalámbrico", descripcion: "Mouse óptico inalámbrico USB 2.4GHz", categoriaId: tecnologia.id, precioUnitario: 25000, stockActual: 35, stockMinimo: 5 },
    { codigo: "TEC-002", nombre: "Teclado USB básico", descripcion: "Teclado estándar USB español", categoriaId: tecnologia.id, precioUnitario: 22000, stockActual: 25, stockMinimo: 5 },
    { codigo: "TEC-003", nombre: "Memoria USB 32GB", descripcion: "Memoria USB 3.0 32GB", categoriaId: tecnologia.id, precioUnitario: 18000, stockActual: 40, stockMinimo: 8 },
    { codigo: "TEC-004", nombre: "Cable HDMI 1.5m", descripcion: "Cable HDMI 2.0 alta velocidad 1.5 metros", categoriaId: tecnologia.id, precioUnitario: 15000, stockActual: 30, stockMinimo: 5 },
    { codigo: "TEC-005", nombre: "Audífonos básicos", descripcion: "Audífonos estéreo con micrófono 3.5mm", categoriaId: tecnologia.id, precioUnitario: 12000, stockActual: 3, stockMinimo: 5 },
    { codigo: "ESC-001", nombre: "Cuaderno argollado 100h", descripcion: "Cuaderno argollado 100 hojas cuadriculado", categoriaId: escolar.id, precioUnitario: 8500, stockActual: 120, stockMinimo: 20 },
    { codigo: "ESC-002", nombre: "Lápiz mirado #2 caja x12", descripcion: "Caja x12 lápices grafito #2", categoriaId: escolar.id, precioUnitario: 7200, stockActual: 90, stockMinimo: 15 },
    { codigo: "ESC-003", nombre: "Colores x24", descripcion: "Caja de colores x24 unidades", categoriaId: escolar.id, precioUnitario: 14000, stockActual: 45, stockMinimo: 10 },
    { codigo: "ESC-004", nombre: "Borrador nata grande", descripcion: "Borrador de nata blanco grande", categoriaId: escolar.id, precioUnitario: 1200, stockActual: 200, stockMinimo: 30 },
    { codigo: "ESC-005", nombre: "Regla 30cm", descripcion: "Regla plástica transparente 30cm", categoriaId: escolar.id, precioUnitario: 2000, stockActual: 2, stockMinimo: 10 },
  ]);
  console.log("✅ Productos creados");

  console.log("\n🚀 Datos semilla cargados exitosamente");
  console.log("═══════════════════════════════════════════");
  console.log("  Usuarios de prueba (contraseña: 123456):");
  console.log("  🔑 Admin:        admin@softgest.com");
  console.log("  🔑 Vendedor:     vendedor1@softgest.com");
  console.log("  🔑 Bodeguero:    bodeguero@softgest.com");
  console.log("  🔑 Domiciliario: domiciliario1@softgest.com");
  console.log("═══════════════════════════════════════════\n");
  process.exit(0);
}

seed().catch(e => { console.error("❌ Error:", e); process.exit(1); });
