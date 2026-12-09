// Gestão simples do token JWT (e dos dados do usuário logado) em COOKIE.
//
// Observação: cookies criados pelo JavaScript (document.cookie) NÃO podem ser
// HttpOnly. Para isso o próprio backend teria que enviar o cookie (Set-Cookie).
// Aqui usamos SameSite=Strict e, em HTTPS, Secure.

const TOKEN_COOKIE = "accessToken";
const USER_COOKIE = "authUser";

// Evento disparado sempre que a sessão muda (login/logout/token expirado).
// O AuthProvider escuta esse evento para atualizar o contexto.
export const AUTH_EVENT = "auth-change";

// ---------- funções auxiliares de cookie ----------
function setCookie(name, value, maxAge) {
  let cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; SameSite=Strict`;
  if (location.protocol === "https:") cookie += "; Secure";
  document.cookie = cookie;
}

function getCookie(name) {
  if (typeof document === "undefined") return null; // ex.: scripts rodando no Node
  const item = document.cookie
    .split("; ")
    .find((c) => c.startsWith(`${name}=`));
  return item ? decodeURIComponent(item.split("=")[1]) : null;
}

function deleteCookie(name) {
  document.cookie = `${name}=; path=/; max-age=0; SameSite=Strict`;
}

// ---------- token ----------

// Lê o "payload" (parte do meio) do JWT, sem validar a assinatura.
// Serve apenas para saber o id do usuário (sub), o papel (role) e a expiração (exp).
export function decodeToken(token) {
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}

// Salva o token e os dados do usuário. Os cookies expiram junto com o token ("exp").
export function saveSession(token, user) {
  const payload = decodeToken(token);
  const agora = Math.floor(Date.now() / 1000);
  const maxAge = payload?.exp ? payload.exp - agora : 60 * 60; // padrão: 1h

  setCookie(TOKEN_COOKIE, token, maxAge);
  if (user) {
    const { id, name, email, role, avatarUrl } = user;
    setCookie(
      USER_COOKIE,
      JSON.stringify({ id, name, email, role, avatarUrl }),
      maxAge,
    );
  }
  window.dispatchEvent(new Event(AUTH_EVENT));
}

// Remove token e usuário (logout ou token inválido/expirado).
export function clearSession() {
  deleteCookie(TOKEN_COOKIE);
  deleteCookie(USER_COOKIE);
  window.dispatchEvent(new Event(AUTH_EVENT));
}

// Recupera o token do cookie (ou null se não existir / estiver expirado).
export function getToken() {
  return getCookie(TOKEN_COOKIE);
}

// Dados do usuário logado: { id, name, email, role, avatarUrl } ou null.
// O papel vem do token (payload.role) e, se o backend ainda não o incluir
// no JWT, do usuário devolvido pelo login (cookie authUser).
// O e-mail vem primeiro do cookie authUser, que é atualizado quando o
// usuário edita o perfil (o token só muda no próximo login).

export function getLoggedUser() {
  const token = getToken();
  const payload = token && decodeToken(token);
  if (!payload) return null;

  let saved;
  try {
    saved = JSON.parse(getCookie(USER_COOKIE)) ?? {};
  } catch {
    saved = {};
  }

  return {
    id: Number(payload.sub),
    email: saved.email ?? payload.email,
    name: saved.name,
    role: payload.role ?? saved.role ?? "USER", // enum Role { USER, ADMIN }
    avatarUrl: saved.avatarUrl, // campo ainda não existe no backend
  };
}
