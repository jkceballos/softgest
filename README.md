# 📦 SoftGest – Sistema de Gestión Comercial

## Sistema a la medida para SoftGest Comercial S.A.S.

**Tecnología en Análisis y Desarrollo de Software – SENA**
**Competencias:** 220501093 (Análisis de Requisitos) | 220501094 (Propuesta Técnica)

---

## 📋 Descripción

SoftGest es un sistema web de gestión comercial desarrollado como proyecto integrador. Permite gestionar clientes, productos, inventario, pedidos, entregas, devoluciones y generar reportes de ventas con control de acceso por roles.

### Características principales

- **Gestión de clientes:** CRUD completo con búsqueda y categorización
- **Productos e inventario:** Control de stock en tiempo real con alertas de inventario mínimo
- **Pedidos:** Creación con validación de stock, código único automático (PED-YYYYMMDD-XXX), flujo de estados completo
- **Entregas:** Asignación de domiciliarios, registro de entrega/novedades
- **Devoluciones:** Parciales o totales con actualización automática de inventario
- **Reportes:** Dashboard, ventas por período, productos más vendidos, inventario crítico
- **Auditoría:** Log completo de todas las acciones del sistema
- **Control por roles:** Administrador, Vendedor, Bodeguero, Domiciliario

---

## 🛠️ Tecnologías utilizadas

| Componente | Tecnología | Versión |
|---|---|---|
| **Frontend** | React + Vite | 18.x / 5.x |
| **Estilos** | Tailwind CSS | 3.x |
| **Gráficas** | Recharts | 2.x |
| **Iconos** | Lucide React | 0.441+ |
| **Backend** | Node.js + Express | 18+ / 4.x |
| **ORM** | Sequelize | 6.x |
| **Base de datos** | SQLite | 5.x |
| **Autenticación** | JWT + bcrypt | — |

---

## 📁 Estructura del proyecto

```
softgest/
├── backend/
│   ├── config/
│   │   └── database.js          # Configuración Sequelize + SQLite
│   ├── middleware/
│   │   ├── auth.js              # Middleware JWT (auth + authorize)
│   │   └── audit.js             # Helper para log de auditoría
│   ├── models/
│   │   └── index.js             # 12 modelos Sequelize con relaciones
│   ├── routes/
│   │   ├── auth.js              # Login y perfil
│   │   ├── usuarios.js          # CRUD usuarios
│   │   ├── clientes.js          # CRUD clientes
│   │   ├── productos.js         # CRUD productos + categorías + ajustes inventario
│   │   ├── pedidos.js           # CRUD pedidos + estados + entregas + devoluciones
│   │   └── reportes.js          # Dashboard, ventas, top productos, inventario, log
│   ├── seeders/
│   │   └── seed.js              # Datos iniciales de prueba
│   ├── .env                     # Variables de entorno
│   ├── package.json
│   └── server.js                # Punto de entrada del servidor
├── frontend/
│   ├── src/
│   │   ├── context/
│   │   │   └── AuthContext.jsx   # Contexto de autenticación
│   │   ├── layouts/
│   │   │   └── AppLayout.jsx     # Layout principal con sidebar
│   │   ├── pages/
│   │   │   ├── Login.jsx         # Pantalla de inicio de sesión
│   │   │   ├── Dashboard.jsx     # Panel principal con estadísticas
│   │   │   ├── Clientes.jsx      # Gestión de clientes
│   │   │   ├── Productos.jsx     # Gestión de productos e inventario
│   │   │   ├── Pedidos.jsx       # Listado de pedidos con filtros
│   │   │   ├── NuevoPedido.jsx   # Crear nuevo pedido
│   │   │   ├── DetallePedido.jsx # Detalle + acciones de pedido
│   │   │   ├── Reportes.jsx      # Reportes y auditoría
│   │   │   └── Usuarios.jsx      # Gestión de usuarios
│   │   ├── services/
│   │   │   └── api.js            # Cliente Axios con interceptores
│   │   ├── App.jsx               # Router principal
│   │   ├── main.jsx              # Punto de entrada React
│   │   └── index.css             # Estilos Tailwind + componentes
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
├── .gitignore
└── README.md                     # Esta guía
```

---

## ⚙️ Requisitos previos

Antes de instalar, asegúrese de tener instalado:

1. **Node.js** versión 18 o superior
   - Descargar desde: https://nodejs.org/
   - Verificar: `node --version` (debe mostrar v18.x.x o superior)
   - npm se instala automáticamente con Node.js

2. **Git** (opcional, para clonar el repositorio)
   - Descargar desde: https://git-scm.com/

---

## 🚀 Guía de instalación paso a paso

### Paso 1: Descargar o descomprimir el proyecto

Si recibió un archivo ZIP, descomprímalo en una carpeta de su preferencia.

```bash
# Si usa Git:
git clone <url-del-repositorio>
cd softgest
```

### Paso 2: Instalar dependencias del Backend

Abra una terminal/consola de comandos y navegue a la carpeta del backend:

```bash
cd backend
npm install
```

Esto instalará todas las dependencias necesarias: Express, Sequelize, SQLite3, JWT, bcrypt, etc.

### Paso 3: Cargar datos de prueba (Seed)

Ejecute el siguiente comando para crear la base de datos y cargar los datos iniciales:

```bash
npm run seed
```

Verá una salida similar a:

```
✅ Base de datos creada
✅ Usuarios creados
✅ Clientes creados
✅ Categorías creadas
✅ Productos creados

🚀 Datos semilla cargados exitosamente
═══════════════════════════════════════
  Usuarios de prueba (contraseña: 123456):
  🔑 Admin:        admin@softgest.com
  🔑 Vendedor:     vendedor1@softgest.com
  🔑 Bodeguero:    bodeguero@softgest.com
  🔑 Domiciliario: domiciliario1@softgest.com
═══════════════════════════════════════
```

### Paso 4: Iniciar el servidor Backend

```bash
npm run dev
```

El servidor se iniciará en `http://localhost:4000`. Debería ver:

```
🚀 SoftGest API corriendo en http://localhost:4000
📋 Health check: http://localhost:4000/api/health
```

**Deje esta terminal abierta y abra una nueva para el frontend.**

### Paso 5: Instalar dependencias del Frontend

En una **nueva terminal**, navegue a la carpeta del frontend:

```bash
cd frontend
npm install
```

### Paso 6: Iniciar el servidor Frontend

```bash
npm run dev
```

El frontend se iniciará en `http://localhost:5173`. Verá:

```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

### Paso 7: Acceder a la aplicación

Abra su navegador web y visite:

**http://localhost:5173**

---

## 👥 Usuarios de prueba

| Rol | Correo | Contraseña | Permisos |
|---|---|---|---|
| **Administrador** | admin@softgest.com | 123456 | Acceso total: dashboard, reportes, usuarios, todos los módulos |
| **Vendedor** | vendedor1@softgest.com | 123456 | Clientes, productos (consulta), pedidos (crear/gestionar) |
| **Bodeguero** | bodeguero@softgest.com | 123456 | Productos (gestión completa), inventario, ajustes de stock |
| **Domiciliario** | domiciliario1@softgest.com | 123456 | Pedidos asignados, registro de entregas |

---

## 📱 Funcionalidades por módulo

### 1. Dashboard (Solo Admin)
- Estadísticas en tiempo real: pedidos del día, ventas, pendientes
- Gráficas de productos más vendidos
- Indicadores de stock crítico

### 2. Clientes (Admin, Vendedor)
- Crear, editar y buscar clientes
- Clasificación por tipo (Persona Natural / Empresa)
- Búsqueda por nombre o documento

### 3. Productos e Inventario (Admin, Bodeguero)
- CRUD de productos con categorías
- Indicadores de semáforo: verde (normal), amarillo (cerca del mínimo), rojo (crítico)
- Filtro de productos en stock crítico
- Ajustes de inventario: entrada, salida, ajuste directo con registro de motivo

### 4. Pedidos (Todos los roles)
- **Crear pedido:** Selección de cliente, búsqueda de productos, validación de stock, cálculo automático
- **Código único:** Formato PED-YYYYMMDD-XXX generado automáticamente
- **Flujo de estados:** Pendiente → Confirmado → En preparación → Despachado → Entregado
- **Asignación de domiciliario** al despachar
- **Registro de entrega** por el domiciliario
- **Cancelación** con devolución automática de stock
- **Historial de estados** con fecha, hora y usuario
- **Filtros** por estado

### 5. Reportes (Solo Admin)
- **Ventas:** Total por período, desglose por vendedor
- **Top productos:** Ranking con gráfica de barras
- **Inventario:** Resumen completo, productos críticos resaltados
- **Auditoría:** Log de las últimas 100 acciones del sistema

### 6. Usuarios (Solo Admin)
- Crear y editar usuarios
- Asignar roles: Admin, Vendedor, Bodeguero, Domiciliario
- Activar/desactivar cuentas

---

## 🔐 Arquitectura y seguridad

- **Autenticación:** JWT (JSON Web Tokens) con expiración de 8 horas
- **Cifrado:** Contraseñas almacenadas con bcrypt (factor de costo 10)
- **Autorización:** Middleware de roles que restringe endpoints por perfil
- **Auditoría:** Toda acción relevante se registra con usuario, fecha y datos
- **Transacciones:** Operaciones críticas (crear pedido, devolución) usan transacciones SQL
- **Validaciones:** Stock, campos obligatorios, transiciones de estado permitidas

---

## 🔧 Configuración avanzada

### Variables de entorno (backend/.env)

```env
PORT=4000                                    # Puerto del servidor API
JWT_SECRET=softgest_secret_key_2025_sena_adso  # Clave secreta JWT (cambiar en producción)
JWT_EXPIRES_IN=8h                            # Tiempo de expiración del token
```

### Base de datos

El sistema usa SQLite por simplicidad (archivo `backend/database.sqlite`). Para migrar a PostgreSQL o MySQL en producción, solo cambie la configuración en `backend/config/database.js`.

### Reiniciar datos

Para volver al estado inicial con datos de prueba:

```bash
cd backend
npm run seed
```

**Advertencia:** Esto elimina TODOS los datos y recrea la base de datos.

---

## 🐛 Solución de problemas comunes

| Problema | Solución |
|---|---|
| `npm: command not found` | Instale Node.js desde https://nodejs.org/ |
| Error al instalar dependencias | Elimine `node_modules` y ejecute `npm install` de nuevo |
| Puerto 4000 ya en uso | Cambie el puerto en `backend/.env` o cierre el proceso que lo ocupa |
| Puerto 5173 ya en uso | Vite asignará automáticamente el siguiente disponible |
| "Token inválido" al navegar | Cierre sesión y vuelva a ingresar |
| Base de datos corrupta | Ejecute `npm run seed` en la carpeta backend |
| Pantalla en blanco en el frontend | Verifique que el backend esté corriendo en el puerto 4000 |

---

## 📊 Modelo de datos

El sistema implementa 12 tablas/modelos:

**Núcleo:** Usuario, Cliente, Categoria, Producto
**Pedidos:** Pedido, DetallePedido, EstadoPedidoHistorial
**Entregas:** Entrega
**Devoluciones:** Devolucion, DetalleDevolucion
**Inventario:** MovimientoInventario
**Auditoría:** LogAuditoria

Las relaciones y cardinalidades corresponden al Modelo de Dominio documentado en el ejercicio integrador.

---

## 📝 Notas para el instructor

- El proyecto es funcional y puede usarse para demostraciones en clase
- Los datos semilla incluyen productos con stock crítico (audífonos, reglas) para demostrar las alertas
- Se puede realizar el flujo completo: crear cliente → crear pedido → confirmar → preparar → despachar → entregar
- El log de auditoría registra todas las acciones para demostrar trazabilidad
- El diseño es responsivo y funciona en dispositivos móviles

---

*Desarrollado como material de apoyo para el programa Tecnólogo en ADSO – SENA*
