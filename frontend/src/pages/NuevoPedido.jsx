import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { Plus, Trash2, Search, ArrowLeft, ShoppingCart } from "lucide-react";

export default function NuevoPedido() {
  const navigate = useNavigate();
  const [clientes, setClientes] = useState([]);
  const [productos, setProductos] = useState([]);
  const [clienteId, setClienteId] = useState("");
  const [observaciones, setObservaciones] = useState("");
  const [items, setItems] = useState([]);
  const [buscarProd, setBuscarProd] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [clienteSearch, setClienteSearch] = useState("");

  useEffect(() => { api.get("/clientes").then(r => setClientes(r.data)); }, []);
  useEffect(() => { api.get(`/productos?q=${buscarProd}`).then(r => setProductos(r.data)); }, [buscarProd]);

  const addItem = (prod) => {
    if (items.find(i => i.productoId === prod.id)) return;
    setItems([...items, { productoId: prod.id, codigo: prod.codigo, nombre: prod.nombre, precioUnitario: parseFloat(prod.precioUnitario), stockDisponible: prod.stockActual, cantidad: 1 }]);
    setBuscarProd("");
  };

  const updateCantidad = (idx, cant) => {
    const updated = [...items];
    updated[idx].cantidad = Math.max(1, Math.min(cant, updated[idx].stockDisponible));
    setItems(updated);
  };

  const removeItem = (idx) => setItems(items.filter((_, i) => i !== idx));
  const total = items.reduce((s, i) => s + i.precioUnitario * i.cantidad, 0);

  const submit = async () => {
    setError("");
    if (!clienteId) return setError("Seleccione un cliente");
    if (!items.length) return setError("Agregue al menos un producto");
    setSaving(true);
    try {
      const { data } = await api.post("/pedidos", { clienteId: parseInt(clienteId), observaciones, items: items.map(i => ({ productoId: i.productoId, cantidad: i.cantidad })) });
      navigate(`/pedidos/${data.id}`);
    } catch (err) { setError(err.response?.data?.error || "Error al crear pedido"); }
    setSaving(false);
  };

  const filteredClientes = clienteSearch ? clientes.filter(c => c.nombreCompleto.toLowerCase().includes(clienteSearch.toLowerCase()) || c.numDocumento.includes(clienteSearch)) : clientes;
  const filteredProds = productos.filter(p => p.stockActual > 0 && !items.find(i => i.productoId === p.id));

  return (
    <div className="max-w-4xl mx-auto">
      <button onClick={() => navigate("/pedidos")} className="btn-secondary mb-4"><ArrowLeft size={16} /> Volver a pedidos</button>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Nuevo Pedido</h1>

      {error && <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-lg mb-4 border border-red-200">{error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: form */}
        <div className="lg:col-span-2 space-y-4">
          {/* Cliente */}
          <div className="card">
            <h3 className="font-semibold text-gray-700 mb-3">1. Seleccionar cliente</h3>
            <input className="input mb-2" placeholder="Buscar cliente por nombre o documento..." value={clienteSearch} onChange={e => setClienteSearch(e.target.value)} />
            <select className="input" value={clienteId} onChange={e => setClienteId(e.target.value)} required>
              <option value="">— Seleccione un cliente —</option>
              {filteredClientes.map(c => <option key={c.id} value={c.id}>{c.nombreCompleto} ({c.tipoDocumento} {c.numDocumento})</option>)}
            </select>
          </div>

          {/* Productos */}
          <div className="card">
            <h3 className="font-semibold text-gray-700 mb-3">2. Agregar productos</h3>
            <div className="relative mb-3">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className="input pl-10" placeholder="Buscar producto por nombre o código..." value={buscarProd} onChange={e => setBuscarProd(e.target.value)} />
            </div>
            {buscarProd && (
              <div className="border border-gray-200 rounded-lg max-h-48 overflow-y-auto mb-3">
                {filteredProds.slice(0, 8).map(p => (
                  <button key={p.id} onClick={() => addItem(p)} className="w-full flex items-center justify-between px-3 py-2 hover:bg-blue-50 text-left text-sm border-b border-gray-50 last:border-0">
                    <span><span className="font-mono text-xs text-gray-500 mr-2">{p.codigo}</span>{p.nombre}</span>
                    <span className="text-xs text-gray-400">Stock: {p.stockActual} | ${Number(p.precioUnitario).toLocaleString("es-CO")}</span>
                  </button>
                ))}
                {filteredProds.length === 0 && <p className="text-center text-gray-400 text-sm py-4">Sin resultados</p>}
              </div>
            )}

            {items.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead><tr>
                    <th className="table-header">Producto</th>
                    <th className="table-header text-center w-24">Cant.</th>
                    <th className="table-header text-right">P. Unit.</th>
                    <th className="table-header text-right">Subtotal</th>
                    <th className="table-header w-10"></th>
                  </tr></thead>
                  <tbody>
                    {items.map((item, idx) => (
                      <tr key={item.productoId}>
                        <td className="table-cell"><span className="font-mono text-xs text-gray-400 mr-1">{item.codigo}</span>{item.nombre}<br/><span className="text-xs text-gray-400">Disp: {item.stockDisponible}</span></td>
                        <td className="table-cell text-center">
                          <input type="number" className="input w-20 text-center mx-auto" min={1} max={item.stockDisponible} value={item.cantidad} onChange={e => updateCantidad(idx, parseInt(e.target.value) || 1)} />
                        </td>
                        <td className="table-cell text-right">${Number(item.precioUnitario).toLocaleString("es-CO")}</td>
                        <td className="table-cell text-right font-semibold">${(item.precioUnitario * item.cantidad).toLocaleString("es-CO")}</td>
                        <td className="table-cell"><button onClick={() => removeItem(idx)} className="text-red-500 hover:text-red-700"><Trash2 size={15} /></button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center text-gray-400 py-8 text-sm">Busque y seleccione productos para agregarlos al pedido</div>
            )}
          </div>

          {/* Observaciones */}
          <div className="card">
            <h3 className="font-semibold text-gray-700 mb-3">3. Observaciones</h3>
            <textarea className="input" rows={2} placeholder="Observaciones opcionales del pedido..." value={observaciones} onChange={e => setObservaciones(e.target.value)} />
          </div>
        </div>

        {/* Right: summary */}
        <div>
          <div className="card sticky top-20">
            <h3 className="font-semibold text-gray-700 mb-4">Resumen del pedido</h3>
            <div className="space-y-2 text-sm mb-4">
              <div className="flex justify-between"><span className="text-gray-500">Productos:</span><span className="font-medium">{items.length}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Unidades:</span><span className="font-medium">{items.reduce((s, i) => s + i.cantidad, 0)}</span></div>
              <div className="border-t pt-2 flex justify-between text-lg"><span className="font-semibold">Total:</span><span className="font-bold text-blue-700">${total.toLocaleString("es-CO")}</span></div>
            </div>
            <button onClick={submit} disabled={saving || !clienteId || !items.length} className="btn-primary w-full justify-center py-3">
              <ShoppingCart size={18} /> {saving ? "Creando..." : "Confirmar pedido"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
