import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { Plus, Search, Edit2, X, AlertTriangle, PackagePlus, ArrowUpDown } from "lucide-react";

const emptyProducto = { codigo: "", nombre: "", descripcion: "", categoriaId: "", precioUnitario: "", stockActual: 0, stockMinimo: 5 };

export default function Productos() {
  const { hasRole } = useAuth();
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [search, setSearch] = useState("");
  const [soloAlerta, setSoloAlerta] = useState(false);
  const [modal, setModal] = useState(false);
  const [ajusteModal, setAjusteModal] = useState(null);
  const [form, setForm] = useState(emptyProducto);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState("");
  const [ajusteForm, setAjusteForm] = useState({ tipo: "ENTRADA", cantidad: 0, motivo: "" });

  const load = () => api.get(`/productos?q=${search}&alerta=${soloAlerta}`).then(r => setProductos(r.data));
  const loadCats = () => api.get("/productos/categorias").then(r => setCategorias(r.data));

  useEffect(() => { loadCats(); }, []);
  useEffect(() => { load(); }, [search, soloAlerta]);

  const save = async (e) => {
    e.preventDefault(); setError("");
    try {
      const payload = { ...form, precioUnitario: parseFloat(form.precioUnitario), stockActual: parseInt(form.stockActual), stockMinimo: parseInt(form.stockMinimo), categoriaId: parseInt(form.categoriaId) };
      if (editId) await api.put(`/productos/${editId}`, payload);
      else await api.post("/productos", payload);
      setModal(false); setForm(emptyProducto); setEditId(null); load();
    } catch (err) { setError(err.response?.data?.error || "Error al guardar"); }
  };

  const ajustar = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/productos/${ajusteModal.id}/ajuste`, { ...ajusteForm, cantidad: parseInt(ajusteForm.cantidad) });
      setAjusteModal(null); setAjusteForm({ tipo: "ENTRADA", cantidad: 0, motivo: "" }); load();
    } catch (err) { alert(err.response?.data?.error || "Error"); }
  };

  const openEdit = (p) => { setForm({ codigo: p.codigo, nombre: p.nombre, descripcion: p.descripcion || "", categoriaId: p.categoriaId || "", precioUnitario: p.precioUnitario, stockActual: p.stockActual, stockMinimo: p.stockMinimo }); setEditId(p.id); setError(""); setModal(true); };
  const openNew = () => { setForm(emptyProducto); setEditId(null); setError(""); setModal(true); };

  const stockColor = (p) => {
    if (p.stockActual <= 0) return "bg-red-100 text-red-700";
    if (p.stockActual <= p.stockMinimo) return "bg-amber-100 text-amber-700";
    return "bg-emerald-100 text-emerald-700";
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Productos e Inventario</h1>
          <p className="text-gray-500 text-sm">{productos.length} productos</p>
        </div>
        {hasRole("ADMIN", "BODEGUERO") && <button onClick={openNew} className="btn-primary"><Plus size={16} /> Nuevo producto</button>}
      </div>

      <div className="card mb-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input pl-10" placeholder="Buscar por nombre o código..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <label className="flex items-center gap-2 cursor-pointer text-sm">
          <input type="checkbox" checked={soloAlerta} onChange={e => setSoloAlerta(e.target.checked)} className="w-4 h-4 rounded border-gray-300 text-red-600 focus:ring-red-500" />
          <AlertTriangle size={16} className="text-red-500" /> Solo stock crítico
        </label>
      </div>

      <div className="card overflow-x-auto p-0">
        <table className="w-full">
          <thead><tr>
            <th className="table-header">Código</th>
            <th className="table-header">Producto</th>
            <th className="table-header hidden md:table-cell">Categoría</th>
            <th className="table-header text-right">Precio</th>
            <th className="table-header text-center">Stock</th>
            <th className="table-header text-center hidden sm:table-cell">Mín.</th>
            <th className="table-header">Acciones</th>
          </tr></thead>
          <tbody>
            {productos.map(p => (
              <tr key={p.id} className="hover:bg-gray-50">
                <td className="table-cell font-mono text-xs font-semibold">{p.codigo}</td>
                <td className="table-cell">
                  <p className="font-medium">{p.nombre}</p>
                  <p className="text-xs text-gray-400 truncate max-w-[200px]">{p.descripcion}</p>
                </td>
                <td className="table-cell hidden md:table-cell text-xs">{p.Categorium?.nombre || p.Categoria?.nombre || "—"}</td>
                <td className="table-cell text-right font-medium">${Number(p.precioUnitario).toLocaleString("es-CO")}</td>
                <td className="table-cell text-center"><span className={`badge ${stockColor(p)}`}>{p.stockActual}</span></td>
                <td className="table-cell text-center hidden sm:table-cell text-xs text-gray-500">{p.stockMinimo}</td>
                <td className="table-cell">
                  <div className="flex items-center gap-1">
                    {hasRole("ADMIN", "BODEGUERO") && (
                      <>
                        <button onClick={() => openEdit(p)} className="p-1 text-blue-600 hover:text-blue-800" title="Editar"><Edit2 size={15} /></button>
                        <button onClick={() => setAjusteModal(p)} className="p-1 text-emerald-600 hover:text-emerald-800" title="Ajuste inventario"><ArrowUpDown size={15} /></button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {productos.length === 0 && <tr><td colSpan={7} className="table-cell text-center text-gray-400 py-8">No se encontraron productos</td></tr>}
          </tbody>
        </table>
      </div>

      {/* Modal Producto */}
      {modal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setModal(false)}>
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold">{editId ? "Editar" : "Nuevo"} producto</h2>
              <button onClick={() => setModal(false)}><X size={20} className="text-gray-400" /></button>
            </div>
            {error && <div className="bg-red-50 text-red-600 text-sm px-3 py-2 rounded-lg mb-3">{error}</div>}
            <form onSubmit={save} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">Código</label><input className="input" required value={form.codigo} onChange={e => setForm({...form, codigo: e.target.value})} placeholder="PAP-001" /></div>
                <div><label className="label">Categoría</label>
                  <select className="input" required value={form.categoriaId} onChange={e => setForm({...form, categoriaId: e.target.value})}>
                    <option value="">Seleccionar...</option>
                    {categorias.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                  </select>
                </div>
              </div>
              <div><label className="label">Nombre</label><input className="input" required value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} /></div>
              <div><label className="label">Descripción</label><textarea className="input" rows={2} value={form.descripcion} onChange={e => setForm({...form, descripcion: e.target.value})} /></div>
              <div className="grid grid-cols-3 gap-3">
                <div><label className="label">Precio ($)</label><input className="input" type="number" min="0" step="100" required value={form.precioUnitario} onChange={e => setForm({...form, precioUnitario: e.target.value})} /></div>
                <div><label className="label">Stock actual</label><input className="input" type="number" min="0" value={form.stockActual} onChange={e => setForm({...form, stockActual: e.target.value})} /></div>
                <div><label className="label">Stock mínimo</label><input className="input" type="number" min="0" value={form.stockMinimo} onChange={e => setForm({...form, stockMinimo: e.target.value})} /></div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModal(false)} className="btn-secondary flex-1 justify-center">Cancelar</button>
                <button type="submit" className="btn-primary flex-1 justify-center">{editId ? "Guardar" : "Crear"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Ajuste Inventario */}
      {ajusteModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setAjusteModal(null)}>
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-2xl" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-bold mb-1">Ajuste de inventario</h2>
            <p className="text-sm text-gray-500 mb-4">{ajusteModal.codigo} – {ajusteModal.nombre} (Stock actual: {ajusteModal.stockActual})</p>
            <form onSubmit={ajustar} className="space-y-3">
              <div><label className="label">Tipo de movimiento</label>
                <select className="input" value={ajusteForm.tipo} onChange={e => setAjusteForm({...ajusteForm, tipo: e.target.value})}>
                  <option value="ENTRADA">Entrada (+)</option>
                  <option value="SALIDA">Salida (-)</option>
                  <option value="AJUSTE">Ajuste directo (=)</option>
                </select>
              </div>
              <div><label className="label">Cantidad</label><input className="input" type="number" min="0" required value={ajusteForm.cantidad} onChange={e => setAjusteForm({...ajusteForm, cantidad: e.target.value})} /></div>
              <div><label className="label">Motivo</label><input className="input" required value={ajusteForm.motivo} onChange={e => setAjusteForm({...ajusteForm, motivo: e.target.value})} placeholder="Ej: Recepción de proveedor" /></div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setAjusteModal(null)} className="btn-secondary flex-1 justify-center">Cancelar</button>
                <button type="submit" className="btn-success flex-1 justify-center">Aplicar ajuste</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
