import { useEffect, useState } from "react";
import api from "../services/api";
import { BarChart3, Package, AlertTriangle, FileText, TrendingUp } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

const tabs = [
  { id: "ventas", label: "Ventas", icon: TrendingUp },
  { id: "productos", label: "Top Productos", icon: BarChart3 },
  { id: "inventario", label: "Inventario", icon: Package },
  { id: "log", label: "Auditoría", icon: FileText },
];

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899", "#14b8a6", "#f97316"];

export default function Reportes() {
  const [tab, setTab] = useState("ventas");
  const [desde, setDesde] = useState(() => { const d = new Date(); d.setDate(1); return d.toISOString().slice(0, 10); });
  const [hasta, setHasta] = useState(() => new Date().toISOString().slice(0, 10));
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadTab = () => {
    setLoading(true); setData(null);
    const endpoints = {
      ventas: `/reportes/ventas?desde=${desde}&hasta=${hasta}`,
      productos: `/reportes/productos-top?limite=10&desde=${desde}&hasta=${hasta}`,
      inventario: `/reportes/inventario`,
      log: `/reportes/log?limite=100`,
    };
    api.get(endpoints[tab]).then(r => setData(r.data)).finally(() => setLoading(false));
  };
  useEffect(() => { loadTab(); }, [tab, desde, hasta]);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-1">Reportes</h1>
      <p className="text-gray-500 text-sm mb-6">Información y análisis del negocio</p>

      <div className="flex flex-wrap gap-2 mb-4">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`btn ${tab === t.id ? "bg-blue-600 text-white" : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"}`}>
            <t.icon size={16} /> {t.label}
          </button>
        ))}
      </div>

      {["ventas", "productos"].includes(tab) && (
        <div className="card mb-4 flex flex-wrap gap-3 items-center">
          <label className="text-sm text-gray-500">Desde:</label>
          <input type="date" className="input w-auto" value={desde} onChange={e => setDesde(e.target.value)} />
          <label className="text-sm text-gray-500">Hasta:</label>
          <input type="date" className="input w-auto" value={hasta} onChange={e => setHasta(e.target.value)} />
        </div>
      )}

      {loading && <div className="flex justify-center py-16"><div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" /></div>}

      {!loading && data && tab === "ventas" && (
        <div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div className="card"><p className="text-sm text-gray-500">Total ventas</p><p className="text-3xl font-bold text-emerald-700">${Number(data.totalVentas).toLocaleString("es-CO")}</p></div>
            <div className="card"><p className="text-sm text-gray-500">Total pedidos</p><p className="text-3xl font-bold text-blue-700">{data.totalPedidos}</p></div>
          </div>
          {data.porVendedor && Object.keys(data.porVendedor).length > 0 && (
            <div className="card mb-4">
              <h3 className="font-semibold text-gray-700 mb-3">Ventas por vendedor</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead><tr><th className="table-header">Vendedor</th><th className="table-header text-center">Pedidos</th><th className="table-header text-right">Total</th></tr></thead>
                  <tbody>
                    {Object.entries(data.porVendedor).map(([name, v]) => (
                      <tr key={name}><td className="table-cell font-medium">{name}</td><td className="table-cell text-center">{v.cantidad}</td><td className="table-cell text-right font-semibold">${Number(v.total).toLocaleString("es-CO")}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          <div className="card p-0 overflow-x-auto">
            <div className="px-4 pt-4"><h3 className="font-semibold text-gray-700 mb-2">Detalle de pedidos</h3></div>
            <table className="w-full">
              <thead><tr><th className="table-header">Código</th><th className="table-header">Cliente</th><th className="table-header">Vendedor</th><th className="table-header">Estado</th><th className="table-header text-right">Total</th></tr></thead>
              <tbody>
                {data.pedidos?.slice(0, 50).map(p => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="table-cell font-mono text-xs">{p.codigoPedido}</td>
                    <td className="table-cell">{p.Cliente?.nombreCompleto}</td>
                    <td className="table-cell">{p.vendedor ? `${p.vendedor.nombre} ${p.vendedor.apellido}` : ""}</td>
                    <td className="table-cell"><span className="badge bg-gray-100 text-gray-700">{p.estado}</span></td>
                    <td className="table-cell text-right font-medium">${Number(p.total).toLocaleString("es-CO")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {!loading && data && tab === "productos" && (
        <div className="card">
          <h3 className="font-semibold text-gray-700 mb-4">Top 10 productos más vendidos</h3>
          {data.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={data.map(p => ({ name: p.Producto?.nombre || "—", cantidad: parseInt(p.dataValues?.totalCantidad || p.totalCantidad || 0), ventas: parseFloat(p.dataValues?.totalVentas || p.totalVentas || 0) }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-20} textAnchor="end" height={80} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v, n) => n === "ventas" ? `$${Number(v).toLocaleString("es-CO")}` : v} />
                  <Bar dataKey="cantidad" name="Unidades" radius={[6, 6, 0, 0]}>
                    {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <div className="overflow-x-auto mt-4">
                <table className="w-full">
                  <thead><tr><th className="table-header">#</th><th className="table-header">Código</th><th className="table-header">Producto</th><th className="table-header text-center">Unidades</th><th className="table-header text-right">Total ventas</th></tr></thead>
                  <tbody>
                    {data.map((p, i) => (
                      <tr key={i}><td className="table-cell font-bold text-gray-400">{i + 1}</td><td className="table-cell font-mono text-xs">{p.Producto?.codigo}</td><td className="table-cell font-medium">{p.Producto?.nombre}</td><td className="table-cell text-center font-semibold">{p.dataValues?.totalCantidad || p.totalCantidad}</td><td className="table-cell text-right font-semibold">${Number(p.dataValues?.totalVentas || p.totalVentas || 0).toLocaleString("es-CO")}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : <p className="text-center text-gray-400 py-12">Sin datos de ventas en el período seleccionado</p>}
        </div>
      )}

      {!loading && data && tab === "inventario" && (
        <div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
            <div className="card"><p className="text-sm text-gray-500">Total productos</p><p className="text-3xl font-bold text-blue-700">{data.total}</p></div>
            <div className="card"><p className="text-sm text-gray-500">En stock crítico</p><p className={`text-3xl font-bold ${data.criticos > 0 ? "text-red-600" : "text-emerald-600"}`}>{data.criticos}</p></div>
            <div className="card"><p className="text-sm text-gray-500">Sin problemas</p><p className="text-3xl font-bold text-emerald-600">{data.total - data.criticos}</p></div>
          </div>
          {data.productosCriticos?.length > 0 && (
            <div className="card mb-4 border-red-200">
              <div className="flex items-center gap-2 mb-3"><AlertTriangle size={18} className="text-red-500" /><h3 className="font-semibold text-red-700">Productos en stock crítico</h3></div>
              <table className="w-full">
                <thead><tr><th className="table-header">Código</th><th className="table-header">Producto</th><th className="table-header text-center">Stock</th><th className="table-header text-center">Mínimo</th><th className="table-header text-center">Déficit</th></tr></thead>
                <tbody>
                  {data.productosCriticos.map(p => (
                    <tr key={p.id} className="bg-red-50/50"><td className="table-cell font-mono text-xs">{p.codigo}</td><td className="table-cell font-medium">{p.nombre}</td><td className="table-cell text-center"><span className="badge bg-red-100 text-red-700">{p.stockActual}</span></td><td className="table-cell text-center">{p.stockMinimo}</td><td className="table-cell text-center font-bold text-red-600">{p.stockMinimo - p.stockActual}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="card p-0 overflow-x-auto">
            <div className="px-4 pt-4"><h3 className="font-semibold text-gray-700">Inventario completo</h3></div>
            <table className="w-full">
              <thead><tr><th className="table-header">Código</th><th className="table-header">Producto</th><th className="table-header text-center">Stock</th><th className="table-header text-center">Mínimo</th><th className="table-header text-right">P. Unit.</th></tr></thead>
              <tbody>
                {data.productos?.map(p => (
                  <tr key={p.id} className="hover:bg-gray-50"><td className="table-cell font-mono text-xs">{p.codigo}</td><td className="table-cell">{p.nombre}</td><td className="table-cell text-center"><span className={`badge ${p.stockActual <= p.stockMinimo ? (p.stockActual <= 0 ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700") : "bg-emerald-100 text-emerald-700"}`}>{p.stockActual}</span></td><td className="table-cell text-center text-gray-500">{p.stockMinimo}</td><td className="table-cell text-right">${Number(p.precioUnitario).toLocaleString("es-CO")}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {!loading && data && tab === "log" && (
        <div className="card p-0 overflow-x-auto">
          <div className="px-4 pt-4"><h3 className="font-semibold text-gray-700 mb-2">Últimas 100 acciones del sistema</h3></div>
          <table className="w-full">
            <thead><tr><th className="table-header">Fecha</th><th className="table-header">Usuario</th><th className="table-header">Acción</th><th className="table-header">Entidad</th><th className="table-header">ID</th></tr></thead>
            <tbody>
              {data.map(l => (
                <tr key={l.id} className="hover:bg-gray-50">
                  <td className="table-cell text-xs text-gray-500">{new Date(l.fecha).toLocaleString("es-CO")}</td>
                  <td className="table-cell text-sm">{l.Usuario ? `${l.Usuario.nombre} ${l.Usuario.apellido}` : "—"}<br/><span className="text-xs text-gray-400">{l.Usuario?.rol}</span></td>
                  <td className="table-cell"><span className="badge bg-blue-100 text-blue-700">{l.accion}</span></td>
                  <td className="table-cell text-sm">{l.entidad}</td>
                  <td className="table-cell text-xs font-mono">{l.idEntidad}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
