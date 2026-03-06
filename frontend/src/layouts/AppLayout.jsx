import { useState } from "react";
import { Link, useLocation, Outlet, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { LayoutDashboard, Users, Package, ShoppingCart, Truck, BarChart3, UserCog, LogOut, Menu, X, ChevronDown, AlertTriangle, BoxIcon } from "lucide-react";

const nav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, roles: ["ADMIN"] },
  { to: "/clientes", label: "Clientes", icon: Users, roles: ["ADMIN", "VENDEDOR"] },
  { to: "/productos", label: "Productos", icon: Package, roles: ["ADMIN", "BODEGUERO", "VENDEDOR"] },
  { to: "/pedidos", label: "Pedidos", icon: ShoppingCart, roles: ["ADMIN", "VENDEDOR", "BODEGUERO", "DOMICILIARIO"] },
  { to: "/reportes", label: "Reportes", icon: BarChart3, roles: ["ADMIN"] },
  { to: "/usuarios", label: "Usuarios", icon: UserCog, roles: ["ADMIN"] },
];

export default function AppLayout() {
  const { user, logout, hasRole } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!user) return <Navigate to="/login" />;

  const filteredNav = nav.filter((n) => n.roles.some((r) => user.rol === r));

  const rolColors = { ADMIN: "bg-purple-100 text-purple-700", VENDEDOR: "bg-blue-100 text-blue-700", BODEGUERO: "bg-emerald-100 text-emerald-700", DOMICILIARIO: "bg-amber-100 text-amber-700" };

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-gray-900 text-white transform transition-transform lg:translate-x-0 lg:static lg:flex-shrink-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center gap-3 px-5 py-5 border-b border-gray-700">
          <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center">
            <BoxIcon size={20} />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">SoftGest</h1>
            <p className="text-xs text-gray-400">Gestión Comercial</p>
          </div>
        </div>

        <nav className="mt-4 px-3 space-y-1">
          {filteredNav.map((item) => {
            const active = location.pathname === item.to || (item.to !== "/" && location.pathname.startsWith(item.to));
            return (
              <Link key={item.to} to={item.to} onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${active ? "bg-blue-600 text-white" : "text-gray-300 hover:bg-gray-800 hover:text-white"}`}>
                <item.icon size={18} /> {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-700">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-full bg-gray-700 flex items-center justify-center text-sm font-bold">
              {user.nombre[0]}{user.apellido[0]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user.nombre} {user.apellido}</p>
              <span className={`badge text-[10px] ${rolColors[user.rol]}`}>{user.rol}</span>
            </div>
          </div>
          <button onClick={logout} className="flex items-center gap-2 text-sm text-gray-400 hover:text-red-400 transition w-full">
            <LogOut size={16} /> Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Main */}
      <div className="flex-1 flex flex-col min-h-screen">
        <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-4 lg:px-6 sticky top-0 z-30">
          <button className="lg:hidden p-1" onClick={() => setSidebarOpen(true)}>
            <Menu size={22} />
          </button>
          <div className="flex-1" />
          <span className="text-sm text-gray-500">{new Date().toLocaleDateString("es-CO", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</span>
        </header>
        <main className="flex-1 p-4 lg:p-6 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
