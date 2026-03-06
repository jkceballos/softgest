import { useEffect, useState } from "react";
import api from "../services/api";
import { Plus, Search, Edit2, X } from "lucide-react";

const emptyCliente = { tipoDocumento: "CC", numDocumento: "", nombreCompleto: "", direccion: "", telefono: "", correo: "", categoria: "PERSONA_NATURAL" };

export default function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(emptyCliente);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState("");

  const load = () => api.get(`/clientes?q=${search}`).then(r => setClientes(r.data));
  useEffect(() => { load(); }, [search]);

  const save = async (e) => {
    e.preventDefault(); setError("");
    try {
      if (editId) await api.put(`/clientes/${editId}`, form);
      else await api.post("/clientes", form);
      setModal(false); setForm(emptyCliente); setEditId(null); load();
    } catch (err) { setError(err.response?.data?.error || "Error al guardar"); }
  };

  const openEdit = (c) => { setForm(c); setEditId(c.id); setModal(true); };
  const openNew = () => { setForm(emptyCliente); setEditId(null); setError(""); setModal(true); };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Clientes</h1>
          <p className="text-gray-500 text-sm">{clientes.length} clientes registrados</p>
        </div>
        <button onClick={openNew} className="btn-primary"><Plus size={16} /> Nuevo cliente</button>
      </div>

      <div className="card mb-4">
        <div className="relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input pl-10" placeholder="Buscar por nombre o documento..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="card overflow-x-auto p-0">
        <table className="w-full">
          <thead><tr>
            <th className="table-header">Documento</th>
            <th className="table-header">Nombre</th>
            <th className="table-header hidden md:table-cell">Teléfono</th>
            <th className="table-header hidden lg:table-cell">Dirección</th>
            <th className="table-header">Tipo</th>
            <th className="table-header">Acciones</th>
          </tr></thead>
          <tbody>
            {clientes.map(c => (
              <tr key={c.id} className="hover:bg-gray-50">
                <td className="table-cell font-mono text-xs">{c.tipoDocumento} {c.numDocumento}</td>
                <td className="table-cell font-medium">{c.nombreCompleto}</td>
                <td className="table-cell hidden md:table-cell">{c.telefono}</td>
                <td className="table-cell hidden lg:table-cell text-xs">{c.direccion}</td>
                <td className="table-cell"><span className={`badge ${c.categoria === "EMPRESA" ? "bg-purple-100 text-purple-700" : "bg-blue-100 text-blue-700"}`}>{c.categoria === "EMPRESA" ? "Empresa" : "Natural"}</span></td>
                <td className="table-cell"><button onClick={() => openEdit(c)} className="text-blue-600 hover:text-blue-800"><Edit2 size={16} /></button></td>
              </tr>
            ))}
            {clientes.length === 0 && <tr><td colSpan={6} className="table-cell text-center text-gray-400 py-8">No se encontraron clientes</td></tr>}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setModal(false)}>
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold">{editId ? "Editar" : "Nuevo"} cliente</h2>
              <button onClick={() => setModal(false)}><X size={20} className="text-gray-400" /></button>
            </div>
            {error && <div className="bg-red-50 text-red-600 text-sm px-3 py-2 rounded-lg mb-3">{error}</div>}
            <form onSubmit={save} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">Tipo doc.</label><select className="input" value={form.tipoDocumento} onChange={e => setForm({...form, tipoDocumento: e.target.value})}><option>CC</option><option>NIT</option><option>CE</option><option>TI</option></select></div>
                <div><label className="label">Número</label><input className="input" required value={form.numDocumento} onChange={e => setForm({...form, numDocumento: e.target.value})} /></div>
              </div>
              <div><label className="label">Nombre completo</label><input className="input" required value={form.nombreCompleto} onChange={e => setForm({...form, nombreCompleto: e.target.value})} /></div>
              <div><label className="label">Dirección</label><input className="input" required value={form.direccion} onChange={e => setForm({...form, direccion: e.target.value})} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">Teléfono</label><input className="input" value={form.telefono} onChange={e => setForm({...form, telefono: e.target.value})} /></div>
                <div><label className="label">Correo</label><input className="input" type="email" value={form.correo} onChange={e => setForm({...form, correo: e.target.value})} /></div>
              </div>
              <div><label className="label">Categoría</label><select className="input" value={form.categoria} onChange={e => setForm({...form, categoria: e.target.value})}><option value="PERSONA_NATURAL">Persona Natural</option><option value="EMPRESA">Empresa</option></select></div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModal(false)} className="btn-secondary flex-1 justify-center">Cancelar</button>
                <button type="submit" className="btn-primary flex-1 justify-center">{editId ? "Guardar cambios" : "Crear cliente"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
