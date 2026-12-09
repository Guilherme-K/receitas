// Client HTTP simples baseado em fetch.
//
// Todos os pedidos passam por request(), que:
// - monta o cabeçalho Authorization: Bearer <token> quando há token;
// - envia JSON ou FormData (multipart/form-data) sem brigar com o boundary;
// - converte o status da API no CÓDIGO do Aviso (tabela do roteiro);
// - devolve os dados em caso de sucesso.
import { clearSession, getToken } from "./tokenStorage.js";

// Código do Aviso para cada status da API.
const CODIGO_POR_STATUS = {
  400: "V-40", // Dados inválidos
  401: "A-01", // Login necessário ou inválido
  403: "A-03", // Você não tem permissão para isso
  404: "E-44", // Receita não encontrada
};

// Erro com o codigo usado pelo componente <Aviso /> e a mensagem vinda da API.
export class HttpError extends Error {
  constructor(codigo, message, status) {
    super(message);
    this.name = "HttpError";
    this.codigo = codigo;
    this.status = status;
  }
}

function erroDeStatus(status, mensagem) {
  const codigo = CODIGO_POR_STATUS[status] ?? "E-50";
  return new HttpError(codigo, mensagem, status);
}

async function request(method, url, { body, token, form } = {}) {
  const headers = {};
  // FormData precisa do Content-Type com boundary gerado pelo navegador.
  if (!form) {
    headers["content-type"] = "application/json";
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: form ?? (body ? JSON.stringify(body) : undefined),
    });
  } catch {
    // API desligada, sem rede ou endereço errado no .env
    throw new HttpError("E-50", "Falha ao falar com a API.", 0);
  }

  // A resposta tem corpo (204 = sem conteúdo)
  let data = null;
  if (response.status !== 204) {
    try {
      data = await response.json();
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    // Token inválido/expirado: descarta o cookie para forçar novo login
    if (response.status === 401 && token) {
      clearSession();
    }
    const message = data?.error ?? `Erro ${response.status} na requisição`;
    throw erroDeStatus(response.status, message);
  }

  if (response.status !== 204 && data === null) {
    // Resposta que não é JSON também é falha de comunicação com a API
    throw new HttpError("E-50", "Falha ao falar com a API.", response.status);
  }

  return data;
}

export const httpClient = {
  // Pedidos básicos (usados pelo userService; recebem o token nas options).
  get: (url, options) => request("GET", url, options),
  post: (url, body, options) => request("POST", url, { ...options, body }),
  patch: (url, body, options) => request("PATCH", url, { ...options, body }),
  delete: (url, options) => request("DELETE", url, options),

  // Pedidos com o token do usuário logado (usados pelo receitaService).
  getJson: (url) => request("GET", url, { token: getToken() }),
  postJson: (url, body) => request("POST", url, { body, token: getToken() }),
  patchJson: (url, body) => request("PATCH", url, { body, token: getToken() }),
  deleteJson: (url) => request("DELETE", url, { token: getToken() }),
  postForm: (url, formulario) =>
    request("POST", url, { form: formulario, token: getToken() }),
};
