import { httpClient } from "./httpClient";
import { getToken } from "./tokenStorage";
import { API_URL } from "../config";
// O endereço do backend vem da variável de ambiente VITE_API_URL (arquivo .env)
const ENDPOINT = `${API_URL}/users`;

export const userService = {
  list: () => httpClient.get(ENDPOINT, { token: getToken() }),
  getById: (id) => httpClient.get(`${ENDPOINT}/${id}`, { token: getToken() }),
  create: (user) => httpClient.post(ENDPOINT, user, { token: getToken() }),
  update: (id, user) =>
    httpClient.patch(`${ENDPOINT}/${id}`, user, { token: getToken() }),
  remove: (id) => httpClient.delete(`${ENDPOINT}/${id}`, { token: getToken() }),
};
