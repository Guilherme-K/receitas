import { Router } from "express";

const router = Router();

import { prisma } from "../lib/prisma.js"; // NOVO

import createError from "../utils/createError.js";

import bcrypt from "bcryptjs";

import { generateToken } from "../utils/jwt.js"; // NOVO - JWT
import { authenticate, onlySelf, onlyAdmin } from "../middlewares/auth.js";

const userFilter = {
  id: true,
  name: true,
  email: true,
  role: true,
};
// Campos que o cliente NÃO pode definir pelo corpo da requisição
function sanitize(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw createError(400, "O corpo da requisição deve ser um objeto");
  }
  delete data.id;
  delete data.role; // impede alguém de se tornar ADMIN pela API
  delete data.deletedAt; // impede manipular a exclusão lógica
  return data;
}
// GET /api/users (contexto "users")
// O prefixo /api será incluido na importação do módulo.
router.get("/", async (req, res) => {
  // throw new Error('Banco não foi conectado');
  // throw createError(500, "Banco não conectado");

  // TODO: paginar o resultado => NOVO
  const users = await prisma.user.findMany({
    where: { deletedAt: null }, // ignora excluídos logicamente
    select: userFilter,
  });
  res.json(users);
});

// POST /api/users
router.post("/", async (req, res) => {
  const data = sanitize(req.body);

  // NOVO: validar os dados recebidos
  if (typeof data.password !== "string" || data.password.length < 8) {
    throw createError(400, "Senha deve ter pelo menos 8 caracteres");
  }

  // NOVO: criptografar a senha antes de salvar no banco
  data.password = await bcrypt.hash(data.password, 10); // Novo

  const user = await prisma.user.create({
    data: data,
    select: userFilter,
  });
  res.status(201).json(user);
});

// POST /api/users/login
router.post("/login", async (req, res) => {
  const data = req.body;
  if (!data || typeof data !== "object" || Array.isArray(data) ||
      typeof data.password !== "string" || typeof data.email !== "string" || !data.email.trim()) {
    throw createError(401, "O usuário e a senha são obrigatorios");
  }
  // findUnique (sem OrThrow) para não revelar se o e-mail existe (404)
  const user = await prisma.user.findUnique({
    where: {
      email: data.email,
    },
  });
  // usuário excluído logicamente não pode fazer login
  const passwordCheck =
    user &&
    !user.deletedAt &&
    user.password &&
    (await bcrypt.compare(data.password, user.password));
  if (!passwordCheck) {
    throw createError(401, "Usuário ou senha incorreto(s)");
  }
  delete user.password;
  delete user.deletedAt;
  const token = generateToken(user); // NOVO - JWT
  res.json({ user, token });
});

// GET /api/users/:id
router.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const user = await prisma.user.findUniqueOrThrow({
    where: {
      id, // id: id
      deletedAt: null,
    },
    select: userFilter,
  });
  res.json({ user });
});

// PATCH /api/users/:id - protegido: só o próprio usuário (token JWT)
// authenticate -> valida o token | onlySelf -> confere se o :id é o do token
router.patch("/:id", authenticate, onlySelf, async (req, res) => {
  const data = sanitize(req.body);
  const id = Number(req.params.id);
  await prisma.user.findUniqueOrThrow({
    where: { id, deletedAt: null },
  });
  // novo senha
  if (data.password) {
    if (typeof data.password !== "string" || data.password.length < 8) {
      throw createError(400, "Senha deve ter pelo menos 8 caracteres");
    }
    data.password = await bcrypt.hash(data.password, 10);
  }

  const user = await prisma.user.update({
    data, // data: data
    where: { id, deletedAt: null },
    select: userFilter,
  });

  res.json({ user });
});

// DELETE /api/users/:id - exclusão lógica, protegido: só ADMIN
// Não apaga o registro: apenas preenche deletedAt com a data atual.
router.delete("/:id", authenticate, onlyAdmin, async (req, res) => {
  const id = Number(req.params.id);
  // 404 se não existe ou se já foi excluído
  await prisma.user.findUniqueOrThrow({
    where: { id, deletedAt: null },
  });
  await prisma.user.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
  res.status(204).send();
});

export default router;
