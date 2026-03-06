import { useEffect, useState } from "react";
import api from "../services/api";
import { Plus, Edit2, X, Shield } from "lucide-react";

const emptyUser = { nombre: "", apellido: "", correo: "", contrasena: "", rol: "VENDEDOR", estado: true };
const rolColors = { ADMIN: "bg-purple-100 text-purple-700", VENDEDOR: "bg-blue-100 text-blue-700", BODEGUERO: "bg-emerald-100 text-emerald-700", DOMICILIARIO: "bg-amber-100 text-amber-700" };

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(emptyUser);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState("");

  const load = () => api.get("/usuarios").then(r => setUsuarios(r.data));
  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault(); setError("");
    try {
      if (editId) {
        const payload = { ...form };
        if (!payload.contrasena) delete payload.contrasena;
        await api.put(`/usuarios/${editId}`, payload);
      } else {
        if (!form.contrasena) return setError("La contraseña es obligatoria");
        await api.post("/usuarios", form);
      }
      setModal(false); setForm(emptyUser); setEditId(null); load();
    } catch (err) { setError(err.response?.data?.error || "Error al guardar"); }
  };

  const openEdit = (u) => { setForm({ nombre: u.nombre, apellido: u.apellido, correo: u.correo, contrasena: "", rol: u.rol, estado: u.estado }); setEditId(u.id); setError(""); setModal(true); };
  const openNew = () => { setForm(emptyUser); setEditId(null); setError(""); setModal(true); };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Usuarios</h1>
          <p className="text-gray-500 text-sm">{usuarios.length} usuarios registrados</p>
        </div>
        <button onClick={openNew} className="btn-primary"><Plus size={16} /> Nuevo usuario</button>
      </div>

      <div className="card overflow-x-auto p-0">
        <table className="w-full">
          <thead><tr>
            <th className="table-header">Nombre</th>
            <th className="table-header">Correo</th>
            <th className="table-header">Rol</th>
            <th className="table-header text-center">Estado</th>
            <th className="table-header">Acciones</th>
          </tr></thead>
          <tbody>
            {usuarios.map(u => (
              <tr key={u.id} className="hover:bg-gray-50">
                <td className="table-cell font-medium">{u.nombre} {u.apellido}</td>
                <td className="table-cell text-sm">{u.correo}</td>
                <td className="table-cell"><span className={`badge ${rolColors[u.rol]}`}><Shield size={12} className="mr-1" />{u.rol}</span></td>
                <td className="table-cell text-center"><span className={`badge ${u.estado ? "bg-emerald-100 text-emerald-700" : "bg-gray-200 text-gray-500"}`}>{u.estado ? "Activo" : "Inactivo"}</span></td>
                <td className="table-cell"><button onClick={() => openEdit(u)} className="text-blue-600 hover:text-blue-800"><Edit2 size={16} /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setModal(false)}>
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold">{editId ? "Editar" : "Nuevo"} usuario</h2>
              <button onClick={() => setModal(false)}><X size={20} className="text-gray-400" /></button>
            </div>
            {error && <div className="bg-red-50 text-red-600 text-sm px-3 py-2 rounded-lg mb-3">{error}</div>}
            <form onSubmit={save} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">Nombre</label><input className="input" required value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} /></div>
                <div><label className="label">Apellido</label><input className="input" required value={form.apellido} onChange={e => setForm({...form, apellido: e.target.value})} /></div>
              </div>
              <div><label className="label">Correo</label><input className="input" type="email" required value={form.correo} onChange={e => setForm({...form, correo: e.target.value})} /></div>
              <div><label className="label">Contraseña {editId && "(dejar vacío para no cambiar)"}</label><input className="input" type="password" value={form.contrasena} onChange={e => setForm({...form, contrasena: e.target.value})} placeholder={editId ? "Sin cambios" : "Mínimo 6 caracteres"} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">Rol</label>
                  <select className="input" value={form.rol} onChange={e => setForm({...form, rol: e.target.value})}>
                    <option value="ADMIN">Administrador</option>
                    <option value="VENDEDOR">Vendedor</option>
                    <option value="BODEGUERO">Bodeguero</option>
                    <option value="DOMICILIARIO">Domiciliario</option>
                  </select>
                </div>
                <div><label className="label">Estado</label>
                  <select className="input" value={form.estado} onChange={e => setForm({...form, estado: e.target.value === "true"})}>
                    <option value="true">Activo</option>
                    <option value="false">Inactivo</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModal(false)} className="btn-secondary flex-1 justify-center">Cancelar</button>
                <button type="submit" className="btn-primary flex-1 justify-center">{editId ? "Guardar" : "Crear"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
