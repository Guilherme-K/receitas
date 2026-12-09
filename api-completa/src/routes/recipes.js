import { Router } from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';

import { prisma } from '../lib/prisma.js';
import createError from '../utils/createError.js';
import { parseId, listOptions } from '../utils/query.js';
import { authenticate, onlyRecipeOwnerOrAdmin } from '../middlewares/auth.js';
import { uploadImage, folder } from '../middlewares/upload.js';

const router = Router();

// Campos que o cliente pode usar no ?select= e no ?sortBy=
const recipeFields = [
    'id', 'name', 'ingredients', 'instructions', 'prepTimeMinutes',
    'cookTimeMinutes', 'servings', 'difficulty', 'cuisine',
    'caloriesPerServing', 'tags', 'userId', 'image', 'rating',
    'reviewCount', 'mealType', 'createdAt', 'updatedAt'
];

// Campos que o cliente pode enviar no POST e no PATCH
const editableFields = [
    'name', 'ingredients', 'instructions', 'prepTimeMinutes',
    'cookTimeMinutes', 'servings', 'difficulty', 'cuisine',
    'caloriesPerServing', 'tags', 'mealType'
];

// Responde no formato da DummyJSON: { recipes, total, skip, limit }
// where: filtro extra (busca, tag, tipo de refeição, autor)
async function sendList(req, res, where = {}) {
    const options = listOptions(req.query, recipeFields);
    const filter = { ...where, deletedAt: null }; // ignora as excluídas
    if (!options.select) {
        options.omit = { deletedAt: true }; // não mostra o deletedAt
    }
    const recipes = await prisma.recipe.findMany({ where: filter, ...options });
    const total = await prisma.recipe.count({ where: filter });
    // limit = quantas receitas vieram nesta página (igual à DummyJSON)
    res.json({ recipes, total, skip: options.skip, limit: recipes.length });
}

// Ids das receitas cuja lista (tags ou mealType) tem o valor,
// sem diferenciar maiúsculas de minúsculas (pizza = Pizza)
async function idsWith(field, value) {
    const rows = await prisma.recipe.findMany({
        where: { deletedAt: null },
        select: { id: true, [field]: true }
    });
    const wanted = value.toLowerCase();
    return rows
        .filter((row) => row[field].some((item) => item.toLowerCase() === wanted))
        .map((row) => row.id);
}

// Copia do corpo só os campos permitidos
function pick(body) {
    const data = {};
    for (const field of editableFields) {
        if (body[field] !== undefined) {
            data[field] = body[field];
        }
    }
    return data;
}

// Confere os tipos dos campos. creating = true no POST
function validate(data, creating) {
    if (creating && !data.name) {
        throw createError(400, 'O campo name é obrigatório');
    }
    if (data.name !== undefined && typeof data.name !== 'string') {
        throw createError(400, 'O campo name deve ser um texto');
    }
    for (const field of ['ingredients', 'instructions', 'tags', 'mealType']) {
        const list = data[field];
        if (list === undefined) {
            continue;
        }
        const ok = Array.isArray(list)
            && list.every((item) => typeof item === 'string');
        if (!ok) {
            throw createError(400, `O campo ${field} deve ser uma lista de textos`);
        }
    }
    const numbers = [
        'prepTimeMinutes', 'cookTimeMinutes', 'servings', 'caloriesPerServing'
    ];
    for (const field of numbers) {
        if (data[field] !== undefined && !Number.isInteger(data[field])) {
            throw createError(400, `O campo ${field} deve ser um número inteiro`);
        }
    }
    if (creating && (!data.ingredients?.length || !data.instructions?.length)) {
        throw createError(400, 'Informe ao menos 1 ingrediente e 1 instrução');
    }
}

// GET /api/recipes?limit=10&skip=20&select=name,image&sortBy=name&order=desc
router.get('/', async (req, res) => {
    await sendList(req, res);
});

// GET /api/recipes/search?q=pizza - busca pelo nome
router.get('/search', async (req, res) => {
    const q = req.query.q || '';
    await sendList(req, res, { name: { contains: q } });
});

// GET /api/recipes/tags - todas as tags, sem repetir
router.get('/tags', async (req, res) => {
    const rows = await prisma.recipe.findMany({
        where: { deletedAt: null },
        select: { tags: true }
    });
    const tags = new Set(rows.flatMap((row) => row.tags));
    res.json([...tags].sort());
});

// GET /api/recipes/tag/pizza - receitas com a tag
router.get('/tag/:tag', async (req, res) => {
    const ids = await idsWith('tags', req.params.tag);
    await sendList(req, res, { id: { in: ids } });
});

// GET /api/recipes/meal-type/dinner - receitas do tipo de refeição
router.get('/meal-type/:mealType', async (req, res) => {
    const ids = await idsWith('mealType', req.params.mealType);
    await sendList(req, res, { id: { in: ids } });
});

// GET /api/recipes/user/1 - receitas de um autor
router.get('/user/:userId', async (req, res) => {
    const userId = parseId(req.params.userId);
    await sendList(req, res, { userId });
});

// GET /api/recipes/:id
router.get('/:id', async (req, res) => {
    const id = parseId(req.params.id);
    const recipe = await prisma.recipe.findUniqueOrThrow({
        where: { id, deletedAt: null },
        omit: { deletedAt: true }
    });
    res.json(recipe);
});

// POST /api/recipes - protegido: o autor é o usuário do token
router.post('/', authenticate, async (req, res) => {
    const data = pick(req.body);
    validate(data, true);
    const recipe = await prisma.recipe.create({
        data: { tags: [], mealType: [], ...data, userId: req.user.id },
        omit: { deletedAt: true }
    });
    res.status(201).json(recipe);
});

// PATCH /api/recipes/:id - protegido: só o autor ou ADMIN
router.patch('/:id', authenticate, onlyRecipeOwnerOrAdmin, async (req, res) => {
    const id = parseId(req.params.id);
    const data = pick(req.body);
    validate(data, false);
    const recipe = await prisma.recipe.update({
        where: { id },
        data,
        omit: { deletedAt: true }
    });
    res.json(recipe);
});

// DELETE /api/recipes/:id - exclusão lógica, só o autor ou ADMIN
// Responde como a DummyJSON: a receita com isDeleted e deletedOn
router.delete('/:id', authenticate, onlyRecipeOwnerOrAdmin, async (req, res) => {
    const id = parseId(req.params.id);
    const recipe = await prisma.recipe.update({
        where: { id },
        data: { deletedAt: new Date() }
    });
    const { deletedAt, ...data } = recipe;
    res.json({ ...data, isDeleted: true, deletedOn: deletedAt });
});

// POST /api/recipes/:id/image - envia a imagem no campo "image"
// protegido: só o autor ou ADMIN
router.post('/:id/image', authenticate, onlyRecipeOwnerOrAdmin, uploadImage,
    async (req, res) => {
        if (!req.file) {
            throw createError(400, 'Envie o arquivo no campo image');
        }
        const id = parseId(req.params.id);
        const old = await prisma.recipe.findUnique({
            where: { id },
            select: { image: true }
        });

        // URL pública, ex.: http://localhost:5000/uploads/recipes/recipe-51-...jpg
        const host = `${req.protocol}://${req.get('host')}`;
        const url = `${host}/${folder}/${req.file.filename}`;
        const recipe = await prisma.recipe.update({
            where: { id },
            data: { image: url },
            omit: { deletedAt: true }
        });

        // Apaga a imagem antiga, se ela foi enviada para esta API
        if (old.image && old.image.includes(`/${folder}/`)) {
            await fs.rm(path.join(folder, path.basename(old.image)), { force: true });
        }
        res.json(recipe);
    });

export default router;
