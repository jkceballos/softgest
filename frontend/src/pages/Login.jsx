import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { BoxIcon, Eye, EyeOff } from "lucide-react";

export default function Login() {
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(correo, contrasena);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.error || "Error de conexión");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-600 mb-4 shadow-lg shadow-blue-600/30">
            <BoxIcon size={32} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white">SoftGest</h1>
          <p className="text-blue-300 mt-1">Sistema de Gestión Comercial</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-2xl p-8 space-y-5">
          <h2 className="text-xl font-bold text-gray-800">Iniciar sesión</h2>

          {error && <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-lg border border-red-200">{error}</div>}

          <div>
            <label className="label">Correo electrónico</label>
            <input type="email" className="input" placeholder="usuario@softgest.com" value={correo} onChange={(e) => setCorreo(e.target.value)} required />
          </div>

          <div>
            <label className="label">Contraseña</label>
            <div className="relative">
              <input type={showPass ? "text" : "password"} className="input pr-10" placeholder="••••••" value={contrasena} onChange={(e) => setContrasena(e.target.value)} required />
              <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600" onClick={() => setShowPass(!showPass)}>
                {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-2.5">
            {loading ? "Ingresando..." : "Ingresar"}
          </button>

          <div className="bg-blue-50 rounded-lg p-3 mt-4">
            <p className="text-xs font-semibold text-blue-800 mb-1">Usuarios de prueba (clave: 123456)</p>
            <div className="text-xs text-blue-700 space-y-0.5">
              <p>Admin: admin@softgest.com</p>
              <p>Vendedor: vendedor1@softgest.com</p>
              <p>Bodeguero: bodeguero@softgest.com</p>
              <p>Domiciliario: domiciliario1@softgest.com</p>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
