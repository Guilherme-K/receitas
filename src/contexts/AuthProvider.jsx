import { useEffect, useState } from "react";
import { AuthContext } from "./AuthContext";
import { authService } from "../services/authService";
import { AUTH_EVENT } from "../services/tokenStorage";

export function AuthProvider({ children }) {
  // Carrega o usuário a partir do token salvo no cookie (se existir).
  // A leitura do cookie é síncrona, então não precisamos de estado "loading".
  const [user, setUser] = useState(() => authService.getLoggedUser());

  // Se a sessão mudar fora do contexto (ex.: API respondeu 401 e o
  // httpClient apagou o cookie), atualiza o usuário do contexto.
  useEffect(() => {
    const sync = () => setUser(authService.getLoggedUser());
    window.addEventListener(AUTH_EVENT, sync);
    return () => window.removeEventListener(AUTH_EVENT, sync);
  }, []);

  async function login(email, password) {
    const loggedUser = await authService.login(email, password);
    setUser(loggedUser);
    return loggedUser;
  }

  function logout() {
    authService.logout();
    setUser(null);
  }
  // Atualiza os dados do usuário logado (ex.: depois de editar o perfil),
  // para o menu e as outras telas mostrarem o nome/imagem novos.
  function updateUser(changes) {
    authService.updateLoggedUser(changes);
    setUser(authService.getLoggedUser());
  }

  const value = {
    user,
    isAuthenticated: !!user,
    isAdmin: user?.role === "ADMIN", // enum Role { USER, ADMIN }
    login,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
