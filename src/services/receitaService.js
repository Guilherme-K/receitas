import { httpClient } from "./httpClient.js";
import { API_URL, POR_PAGINA } from "../config.js";

// A API das receitas (api-completa). O VITE_API_URL já termina em /api.
const ENDPOINT = `${API_URL}/recipes`;

// Campos usados nos cartões da lista (o id vem sempre).
const CAMPOS_LISTA = "name,cuisine,difficulty,image,userId";

// Monta a paginação igual à DummyJSON: limit e skip.
function paginacao(pagina) {
  const skip = (pagina - 1) * POR_PAGINA;
  return `limit=${POR_PAGINA}&skip=${skip}&sortBy=id&order=desc&select=${CAMPOS_LISTA}`;
}

// Lista uma página das receitas (mais novas primeiro).
export function listarReceitas(pagina = 1) {
  return httpClient.getJson(`${ENDPOINT}?${paginacao(pagina)}`);
}

// Busca uma receita pelo id (detalhe e edição).
export function buscarReceita(id) {
  return httpClient.getJson(`${ENDPOINT}/${id}`);
}

// Lista uma página das receitas de um autor (Minhas receitas).
export function listarDoAutor(userId, pagina = 1) {
  return httpClient.getJson(`${ENDPOINT}/user/${userId}?${paginacao(pagina)}`);
}

// Cria uma receita: POST /recipes (precisa de login)
export function criarReceita(dados) {
  return httpClient.postJson(ENDPOINT, dados);
}

// Altera os campos enviados: PATCH /recipes/:id (autor ou ADMIN)
export function atualizarReceita(id, dados) {
  return httpClient.patchJson(`${ENDPOINT}/${id}`, dados);
}

// Exclusão lógica: DELETE /recipes/:id (autor ou ADMIN)
export function excluirReceita(id) {
  return httpClient.deleteJson(`${ENDPOINT}/${id}`);
}

// Envia a foto: POST /recipes/:id/image, arquivo no campo "image"
export function enviarImagem(id, arquivo) {
  const formulario = new FormData();
  formulario.append("image", arquivo);
  return httpClient.postForm(`${ENDPOINT}/${id}/image`, formulario);
}
