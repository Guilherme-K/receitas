import createError from "../utils/createError.js";
import { verifyToken } from "../utils/jwt.js";
import { prisma } from "../lib/prisma.js";
import { parseId } from "../utils/query.js";
// Middleware de autenticação:
// exige o cabeçalho "Authorization: Bearer <token>".
// Se o token for válido, guarda os dados do usuário em req.user.
function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw createError(401, "Token não informado");
  }
  const token = authHeader.split(" ")[1];
  try {
    const payload = verifyToken(token);
    req.user = {
      id: Number(payload.sub),
      email: payload.email,
      role: payload.role,
    };
  } catch (err) {
    throw createError(401, "Token inválido ou expirado");
  }
  next();
}
// Middleware de autorização por papel:
// só deixa passar usuários com papel ADMIN.
// Deve ser usado DEPOIS de authenticate.
function onlyAdmin(req, res, next) {
  if (req.user.role !== "ADMIN") {
    throw createError(403, "Acesso permitido apenas para administradores");
  }
  next();
}

function onlySelf(req, res, next) {
  if (Number(req.params.id) !== req.user.id) throw createError(403, "Acesso permitido apenas ao próprio usuário");
  next();
}

// Middleware de autorização para receitas:
// só deixa passar o autor da receita ou um ADMIN.
// Deve ser usado DEPOIS de authenticate.
async function onlyRecipeOwnerOrAdmin(req, res, next) {
  const id = parseId(req.params.id);
  // 404 se a receita não existe ou foi excluída
  const recipe = await prisma.recipe.findUniqueOrThrow({
    where: { id, deletedAt: null },
    select: { userId: true }
  });
  if (recipe.userId !== req.user.id && req.user.role !== "ADMIN") {
    throw createError(403, "Só o autor da receita ou um ADMIN pode fazer isso");
  }
  next();
}

export { authenticate, onlySelf, onlyAdmin, onlyRecipeOwnerOrAdmin };
