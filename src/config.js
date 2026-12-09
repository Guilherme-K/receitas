// Configurações da aplicação lidas das VARIÁVEIS DE AMBIENTE.
//
// O Vite lê o arquivo ".env" na raiz do projeto e expõe em
// import.meta.env apenas as variáveis que começam com VITE_.
// Veja o modelo em ".env.example".
// Endereço do backend JÁ COM /api, ex.: "http://127.0.0.1:5000/api"
// (sem barra no final). Os serviços usam `${API_URL}/recipes`, etc.
// O "?." evita erro quando o arquivo roda fora do Vite (ex.: scripts no Node).
const endereco = import.meta.env?.VITE_API_URL;

export const API_URL = endereco ? endereco.replace(/\/$/, '') : endereco;

if (!API_URL) {
  // Falha cedo e com uma mensagem clara, em vez de requisições para "undefined/api/..."
  throw new Error(
    "VITE_API_URL não definida. Crie o arquivo .env a partir do .env.example e reinicie o servidor.",
  );
}

// Quantidade de receitas por página nas listagens (Receitas e Minhas receitas).
export const POR_PAGINA = 6;
