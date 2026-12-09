import { httpClient } from "./httpClient";
import { API_URL } from "../config";
import { saveSession, clearSession, getLoggedUser, getToken } from "./tokenStorage";
export const authService = {
  // POST /api/users/login -> o backend responde { user, token }
  async login(email, password) {
    const data = await httpClient.post(`${API_URL}/users/login`, {
      email,
      password,
    });
    saveSession(data.token, data.user); // guarda o JWT (e o usuário) em cookie
    return getLoggedUser();
  },
  logout() {
    clearSession();
  },
  // Atualiza os dados do usuário logado (ex.: após editar o perfil).
  // Reaproveita o saveSession com o MESMO token e os dados mesclados.
  updateLoggedUser(changes) {
    const token = getToken();
    if (!token) return; // ninguém logado
    saveSession(token, { ...getLoggedUser(), ...changes });
  },

  getLoggedUser,
};
