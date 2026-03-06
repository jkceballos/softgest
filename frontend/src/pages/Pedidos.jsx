import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { Plus, Search, Eye, ChevronRight, Filter } from "lucide-react";

const estadoColors = {
  PENDIENTE: "bg-yellow-100 text-yellow-700",
  CONFIRMADO: "bg-blue-100 text-blue-700",
  EN_PREPARACION: "bg-indigo-100 text-indigo-700",
  DESPACHADO: "bg-purple-100 text-purple-700",
  ENTREGADO: "bg-emerald-100 text-emerald-700",
  DEVUELTO: "bg-red-100 text-red-700",
  CANCELADO: "bg-gray-200 text-gray-600",
};

const estadoLabels = {
  PENDIENTE: "Pendiente",
  CONFIRMADO: "Confirmado",
  EN_PREPARACION: "En preparación",
  DESPACHADO: "Despachado",
  ENTREGADO: "Entregado",
  DEVUELTO: "Devuelto",
  CANCELADO: "Cancelado",
};

export default function Pedidos() {
  const { hasRole } = useAuth();
  const navigate = useNavigate();
  const [pedidos, setPedidos] = useState([]);
  const [filtroEstado, setFiltroEstado] = useState("");
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api.get(`/pedidos${filtroEstado ? `?estado=${filtroEstado}` : ""}`)
      .then(r => setPedidos(r.data))
      .finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, [filtroEstado]);

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Pedidos</h1>
          <p className="text-gray-500 text-sm">{pedidos.length} pedidos</p>
        </div>
        {hasRole("ADMIN", "VENDEDOR") && (
          <button onClick={() => navigate("/pedidos/nuevo")} className="btn-primary"><Plus size={16} /> Nuevo pedido</button>
        )}
      </div>

      <div className="card mb-4 flex flex-wrap gap-2 items-center">
        <Filter size={16} className="text-gray-400" />
        <button onClick={() => setFiltroEstado("")} className={`badge cursor-pointer ${!filtroEstado ? "bg-gray-800 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>Todos</button>
        {Object.entries(estadoLabels).map(([key, label]) => (
          <button key={key} onClick={() => setFiltroEstado(key)} className={`badge cursor-pointer ${filtroEstado === key ? estadoColors[key] + " ring-2 ring-offset-1 ring-current" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>{label}</button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" /></div>
      ) : (
        <div className="space-y-3">
          {pedidos.map(p => (
            <Link key={p.id} to={`/pedidos/${p.id}`} className="card flex items-center gap-4 hover:shadow-md transition cursor-pointer group p-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono font-bold text-sm text-gray-800">{p.codigoPedido}</span>
                  <span className={`badge ${estadoColors[p.estado]}`}>{estadoLabels[p.estado]}</span>
                </div>
                <p className="text-sm text-gray-600 mt-1">{p.Cliente?.nombreCompleto || "—"}</p>
                <p className="text-xs text-gray-400">{new Date(p.fecha).toLocaleDateString("es-CO", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })} • Vendedor: {p.vendedor ? `${p.vendedor.nombre} ${p.vendedor.apellido}` : "—"}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-lg font-bold text-gray-800">${Number(p.total).toLocaleString("es-CO")}</p>
                {p.entrega?.domiciliario && <p className="text-xs text-gray-400">🛵 {p.entrega.domiciliario.nombre}</p>}
              </div>
              <ChevronRight size={18} className="text-gray-300 group-hover:text-gray-500 flex-shrink-0" />
            </Link>
          ))}
          {pedidos.length === 0 && <div className="card text-center text-gray-400 py-12">No hay pedidos con este filtro</div>}
        </div>
      )}
    </div>
  );
}
