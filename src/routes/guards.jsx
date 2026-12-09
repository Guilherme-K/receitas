import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import AccessDenied from "../pages/AccessDenied";

// Área NÃO logada (ex.: /login): quem já está logado é redirecionado.
export function PublicRoute() {
  const { isAuthenticated, isAdmin } = useAuth();
  if (isAuthenticated) {
    return <Navigate to={isAdmin ? "/users" : "/painel"} replace />;
  }
  return <Outlet />;
}

// Área LOGADA: exige um token válido no cookie.
export function PrivateRoute() {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
}

// Área de ADMINISTRAÇÃO: exige estar logado E ter o papel ADMIN.
// Use dentro de <PrivateRoute> (que já garante o login).
export function AdminRoute() {
  const { isAdmin } = useAuth();
  return isAdmin ? <Outlet /> : <AccessDenied />;
}
