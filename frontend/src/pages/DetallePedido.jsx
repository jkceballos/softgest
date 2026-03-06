import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { ArrowLeft, Truck, CheckCircle, XCircle, Clock, Package, ChevronRight } from "lucide-react";

const estadoColors = { PENDIENTE: "bg-yellow-100 text-yellow-700 border-yellow-300", CONFIRMADO: "bg-blue-100 text-blue-700 border-blue-300", EN_PREPARACION: "bg-indigo-100 text-indigo-700 border-indigo-300", DESPACHADO: "bg-purple-100 text-purple-700 border-purple-300", ENTREGADO: "bg-emerald-100 text-emerald-700 border-emerald-300", DEVUELTO: "bg-red-100 text-red-700 border-red-300", CANCELADO: "bg-gray-200 text-gray-600 border-gray-300" };
const estadoLabels = { PENDIENTE: "Pendiente", CONFIRMADO: "Confirmado", EN_PREPARACION: "En preparación", DESPACHADO: "Despachado", ENTREGADO: "Entregado", DEVUELTO: "Devuelto", CANCELADO: "Cancelado" };
const transiciones = { PENDIENTE: ["CONFIRMADO", "CANCELADO"], CONFIRMADO: ["EN_PREPARACION", "CANCELADO"], EN_PREPARACION: ["DESPACHADO", "CANCELADO"], DESPACHADO: ["ENTREGADO", "DEVUELTO"], ENTREGADO: ["DEVUELTO"] };

export default function DetallePedido() {
  const { id } = useParams();
  const { user, hasRole } = useAuth();
  const navigate = useNavigate();
  const [pedido, setPedido] = useState(null);
  const [domiciliarios, setDomiciliarios] = useState([]);
  const [domiciliarioId, setDomiciliarioId] = useState("");
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api.get(`/pedidos/${id}`).then(r => setPedido(r.data)).finally(() => setLoading(false));
  };
  useEffect(() => { load(); api.get("/usuarios/domiciliarios").then(r => setDomiciliarios(r.data)).catch(() => {}); }, [id]);

  const cambiarEstado = async (estado) => {
    if (!confirm(`¿Cambiar estado a "${estadoLabels[estado]}"?`)) return;
    try {
      await api.put(`/pedidos/${id}/estado`, { estado });
      load();
    } catch (err) { alert(err.response?.data?.error || "Error"); }
  };

  const asignarDomiciliario = async () => {
    if (!domiciliarioId) return alert("Seleccione un domiciliario");
    try {
      await api.post(`/pedidos/${id}/asignar`, { domiciliarioId: parseInt(domiciliarioId) });
      load();
    } catch (err) { alert(err.response?.data?.error || "Error"); }
  };

  const registrarEntrega = async (estado) => {
    const obs = prompt("Observaciones de la entrega (opcional):") || "";
    try {
      await api.put(`/pedidos/${id}/entrega`, { estado, observaciones: obs });
      load();
    } catch (err) { alert(err.response?.data?.error || "Error"); }
  };

  if (loading) return <div className="flex justify-center py-16"><div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" /></div>;
  if (!pedido) return <div className="text-center py-16 text-gray-400">Pedido no encontrado</div>;

  const nextStates = transiciones[pedido.estado] || [];

  return (
    <div className="max-w-4xl mx-auto">
      <button onClick={() => navigate("/pedidos")} className="btn-secondary mb-4"><ArrowLeft size={16} /> Volver</button>

      {/* Header */}
      <div className="card mb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold font-mono">{pedido.codigoPedido}</h1>
            <p className="text-sm text-gray-500">{new Date(pedido.fecha).toLocaleDateString("es-CO", { weekday: "long", day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}</p>
          </div>
          <span className={`badge text-sm px-4 py-1.5 border ${estadoColors[pedido.estado]}`}>{estadoLabels[pedido.estado]}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        {/* Info cliente */}
        <div className="card">
          <h3 className="text-xs font-semibold text-gray-400 uppercase mb-2">Cliente</h3>
          <p className="font-semibold">{pedido.Cliente?.nombreCompleto}</p>
          <p className="text-sm text-gray-500">{pedido.Cliente?.tipoDocumento} {pedido.Cliente?.numDocumento}</p>
          <p className="text-sm text-gray-500">{pedido.Cliente?.direccion}</p>
          <p className="text-sm text-gray-500">{pedido.Cliente?.telefono}</p>
        </div>

        {/* Info vendedor */}
        <div className="card">
          <h3 className="text-xs font-semibold text-gray-400 uppercase mb-2">Vendedor</h3>
          <p className="font-semibold">{pedido.vendedor?.nombre} {pedido.vendedor?.apellido}</p>
        </div>

        {/* Info entrega */}
        <div className="card">
          <h3 className="text-xs font-semibold text-gray-400 uppercase mb-2">Entrega</h3>
          {pedido.entrega ? (
            <>
              <p className="font-semibold">{pedido.entrega.domiciliario?.nombre} {pedido.entrega.domiciliario?.apellido}</p>
              <p className="text-sm text-gray-500">Estado: {pedido.entrega.estado}</p>
              {pedido.entrega.fechaEntrega && <p className="text-sm text-gray-500">Entregado: {new Date(pedido.entrega.fechaEntrega).toLocaleString("es-CO")}</p>}
              {pedido.entrega.observaciones && <p className="text-xs text-gray-400 mt-1">{pedido.entrega.observaciones}</p>}
            </>
          ) : <p className="text-sm text-gray-400">Sin domiciliario asignado</p>}
        </div>
      </div>

      {/* Detalle de productos */}
      <div className="card mb-4 p-0 overflow-x-auto">
        <div className="px-4 pt-4 pb-2"><h3 className="font-semibold text-gray-700">Productos del pedido</h3></div>
        <table className="w-full">
          <thead><tr>
            <th className="table-header">Código</th>
            <th className="table-header">Producto</th>
            <th className="table-header text-center">Cantidad</th>
            <th className="table-header text-right">P. Unitario</th>
            <th className="table-header text-right">Subtotal</th>
          </tr></thead>
          <tbody>
            {pedido.detalles?.map(d => (
              <tr key={d.id}>
                <td className="table-cell font-mono text-xs">{d.Producto?.codigo}</td>
                <td className="table-cell font-medium">{d.Producto?.nombre}</td>
                <td className="table-cell text-center">{d.cantidad}</td>
                <td className="table-cell text-right">${Number(d.precioUnitario).toLocaleString("es-CO")}</td>
                <td className="table-cell text-right font-semibold">${Number(d.subtotal).toLocaleString("es-CO")}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-gray-50">
              <td colSpan={4} className="px-4 py-3 text-right font-bold text-gray-700">TOTAL:</td>
              <td className="px-4 py-3 text-right font-bold text-lg text-blue-700">${Number(pedido.total).toLocaleString("es-CO")}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      {pedido.observaciones && (
        <div className="card mb-4">
          <h3 className="text-xs font-semibold text-gray-400 uppercase mb-1">Observaciones</h3>
          <p className="text-sm text-gray-600">{pedido.observaciones}</p>
        </div>
      )}

      {/* Acciones */}
      {nextStates.length > 0 && (
        <div className="card mb-4">
          <h3 className="font-semibold text-gray-700 mb-3">Acciones disponibles</h3>
          <div className="flex flex-wrap gap-2">
            {nextStates.map(est => {
              if (est === "DESPACHADO" && !pedido.entrega) {
                return (
                  <div key={est} className="flex items-center gap-2 flex-wrap">
                    <select className="input w-48" value={domiciliarioId} onChange={e => setDomiciliarioId(e.target.value)}>
                      <option value="">Seleccionar domiciliario</option>
                      {domiciliarios.map(d => <option key={d.id} value={d.id}>{d.nombre} {d.apellido}</option>)}
                    </select>
                    <button onClick={asignarDomiciliario} className="btn-warning"><Truck size={16} /> Despachar</button>
                  </div>
                );
              }
              if (est === "CANCELADO") return <button key={est} onClick={() => cambiarEstado(est)} className="btn-danger"><XCircle size={16} /> Cancelar pedido</button>;
              return <button key={est} onClick={() => cambiarEstado(est)} className="btn-primary"><CheckCircle size={16} /> {estadoLabels[est]}</button>;
            })}
          </div>

          {/* Domiciliario: registrar entrega */}
          {pedido.estado === "DESPACHADO" && pedido.entrega && hasRole("DOMICILIARIO", "ADMIN") && (
            <div className="mt-3 flex gap-2">
              <button onClick={() => registrarEntrega("ENTREGADA")} className="btn-success"><CheckCircle size={16} /> Marcar como entregado</button>
              <button onClick={() => registrarEntrega("FALLIDA")} className="btn-danger"><XCircle size={16} /> Entrega fallida</button>
            </div>
          )}
        </div>
      )}

      {/* Historial de estados */}
      {pedido.historialEstados?.length > 0 && (
        <div className="card">
          <h3 className="font-semibold text-gray-700 mb-3">Historial de estados</h3>
          <div className="space-y-2">
            {pedido.historialEstados.map((h, i) => (
              <div key={h.id} className="flex items-center gap-3 text-sm">
                <div className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0" />
                <span className="text-gray-400 text-xs w-32 flex-shrink-0">{new Date(h.fecha).toLocaleString("es-CO")}</span>
                {h.estadoAnterior && <span className={`badge text-xs ${estadoColors[h.estadoAnterior]}`}>{estadoLabels[h.estadoAnterior]}</span>}
                {h.estadoAnterior && <ChevronRight size={14} className="text-gray-300" />}
                <span className={`badge text-xs ${estadoColors[h.estadoNuevo]}`}>{estadoLabels[h.estadoNuevo]}</span>
                {h.observaciones && <span className="text-xs text-gray-400">– {h.observaciones}</span>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
