import { createContext, useContext } from "react";

// Contexto de autenticação: compartilha com toda a aplicação
// { user, isAuthenticated, isAdmin, login, logout, updateUser }

// { user, isAuthenticated, isAdmin, login, logout }
export const AuthContext = createContext(null);

// Hook para usar o contexto nos componentes: const { user } = useAuth();
export function useAuth() {
  return useContext(AuthContext);
}
