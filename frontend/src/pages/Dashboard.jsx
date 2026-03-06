import { useEffect, useState } from "react";
import api from "../services/api";
import { Users, Package, ShoppingCart, DollarSign, AlertTriangle, Truck, Clock, TrendingUp } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const StatCard = ({ icon: Icon, label, value, color, sub }) => (
  <div className="card flex items-center gap-4">
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}><Icon size={22} className="text-white" /></div>
    <div>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
      <p className="text-sm text-gray-500">{label}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  </div>
);

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [topProducts, setTopProducts] = useState([]);

  useEffect(() => {
    api.get("/reportes/dashboard").then(r => setData(r.data)).catch(() => {});
    api.get("/reportes/productos-top?limite=5").then(r => setTopProducts(r.data)).catch(() => {});
  }, []);

  if (!data) return <div className="flex items-center justify-center h-64"><div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" /></div>;

  const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];
  const pieData = topProducts.map((p, i) => ({ name: p.Producto?.nombre || "N/A", value: parseInt(p.dataValues?.totalCantidad || p.totalCantidad || 0) }));

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-gray-500 text-sm">Resumen general de SoftGest Comercial S.A.S.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={ShoppingCart} label="Pedidos hoy" value={data.pedidosHoy} color="bg-blue-600" />
        <StatCard icon={DollarSign} label="Ventas hoy" value={`$${Number(data.ventasHoy).toLocaleString("es-CO")}`} color="bg-emerald-600" />
        <StatCard icon={Clock} label="Pedidos pendientes" value={data.pedidosPendientes} color="bg-amber-500" />
        <StatCard icon={Truck} label="En despacho" value={data.pedidosDespachados} color="bg-purple-600" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatCard icon={Users} label="Clientes activos" value={data.totalClientes} color="bg-sky-600" />
        <StatCard icon={Package} label="Productos activos" value={data.totalProductos} color="bg-teal-600" />
        <StatCard icon={AlertTriangle} label="Stock crítico" value={data.productosCriticos} color={data.productosCriticos > 0 ? "bg-red-600" : "bg-gray-400"} sub={data.productosCriticos > 0 ? "¡Requieren atención!" : "Todo en orden"} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-semibold text-gray-700 mb-4">Top 5 productos más vendidos</h3>
          {topProducts.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={pieData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="value" name="Unidades" radius={[6, 6, 0, 0]}>
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-gray-400 text-sm text-center py-12">Sin datos de ventas aún</p>}
        </div>

        <div className="card">
          <h3 className="font-semibold text-gray-700 mb-4">Distribución de ventas</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={90} paddingAngle={3} dataKey="value" label={({ name, percent }) => `${name.slice(0, 15)} (${(percent * 100).toFixed(0)}%)`}>
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : <p className="text-gray-400 text-sm text-center py-12">Sin datos aún</p>}
        </div>
      </div>
    </div>
  );
}
