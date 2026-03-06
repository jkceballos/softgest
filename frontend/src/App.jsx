import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import AppLayout from "./layouts/AppLayout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Clientes from "./pages/Clientes";
import Productos from "./pages/Productos";
import Pedidos from "./pages/Pedidos";
import NuevoPedido from "./pages/NuevoPedido";
import DetallePedido from "./pages/DetallePedido";
import Reportes from "./pages/Reportes";
import Usuarios from "./pages/Usuarios";

function ProtectedRoute({ children, roles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.rol)) return <Navigate to="/" />;
  return children;
}

function AppRoutes() {
  const { user } = useAuth();

  const getDefaultRoute = () => {
    if (!user) return "/login";
    if (user.rol === "ADMIN") return "/";
    return "/pedidos";
  };

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={getDefaultRoute()} /> : <Login />} />
      <Route element={<AppLayout />}>
        <Route path="/" element={<ProtectedRoute roles={["ADMIN"]}><Dashboard /></ProtectedRoute>} />
        <Route path="/clientes" element={<ProtectedRoute roles={["ADMIN", "VENDEDOR"]}><Clientes /></ProtectedRoute>} />
        <Route path="/productos" element={<ProtectedRoute roles={["ADMIN", "BODEGUERO", "VENDEDOR"]}><Productos /></ProtectedRoute>} />
        <Route path="/pedidos" element={<ProtectedRoute><Pedidos /></ProtectedRoute>} />
        <Route path="/pedidos/nuevo" element={<ProtectedRoute roles={["ADMIN", "VENDEDOR"]}><NuevoPedido /></ProtectedRoute>} />
        <Route path="/pedidos/:id" element={<ProtectedRoute><DetallePedido /></ProtectedRoute>} />
        <Route path="/reportes" element={<ProtectedRoute roles={["ADMIN"]}><Reportes /></ProtectedRoute>} />
        <Route path="/usuarios" element={<ProtectedRoute roles={["ADMIN"]}><Usuarios /></ProtectedRoute>} />
      </Route>
      <Route path="*" element={<Navigate to={getDefaultRoute()} />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
