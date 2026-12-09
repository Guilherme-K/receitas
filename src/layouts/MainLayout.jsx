import { Link, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import Avatar from "../components/Avatar";

function MainLayout() {
  // O contexto avisa o layout sempre que o usuário faz login/logout
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="mx-auto max-w-4xl p-4 md:p-6">
      <nav className="flex flex-wrap gap-x-4 gap-y-2 mb-4 md:mb-6">
        <Link to="/home">Home</Link>
        <Link to="/recipe">Receita</Link> {/* */}
        <Link to="/receitas">Receitas</Link>
        {/* Área logada */}
        {isAuthenticated && <Link to="/painel">Painel</Link>}
        {isAuthenticated && (
          <>
            <Link to="/receitas/nova">Nova receita</Link>
            <Link to="/minhas-receitas">Minhas receitas</Link>
          </>
        )}
        {isAdmin && <Link to="/users">Usuários</Link>}
        {isAuthenticated ? (
          <span className="ml-auto flex items-center gap-2">
            {/* Clicar no nome/imagem leva ao perfil */}
            <Link
              to="/perfil"
              className="flex items-center gap-2 hover:underline"
            >
              <Avatar src={user.avatarUrl} name={user.name} size="sm" />
              {user.name ?? user.email} ({user.role})
            </Link>

            <button
              onClick={handleLogout}
              className="text-red-600 hover:underline"
            >
              Sair
            </button>
          </span>
        ) : (
          <Link to="/login" className="ml-auto">
            Login
          </Link>
        )}
      </nav>

      {/* Rendererizar automaticamente em Outlet (substitui) */}
      <Outlet />
    </div>
  );
}
export default MainLayout;
