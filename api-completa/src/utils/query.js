import createError from './createError.js';

// Converte o :id da URL em número.
// Responde 400 se não for um inteiro positivo (ex.: /api/recipes/abc).
function parseId(value) {
    const id = Number(value);
    if (!Number.isInteger(id) || id < 1) {
        throw createError(400, 'O id deve ser um número inteiro positivo');
    }
    return id;
}

// Lê limit, skip, sortBy, order e select da URL e monta as opções
// do Prisma (take, skip, orderBy, select), igual à DummyJSON.
// fields: campos que o cliente pode usar no sortBy e no select.
function listOptions(query, fields) {
    const limit = query.limit === undefined ? 30 : Number(query.limit);
    const skip = query.skip === undefined ? 0 : Number(query.skip);
    if (!Number.isInteger(limit) || limit < 0) {
        throw createError(400, 'O limit deve ser um número inteiro >= 0');
    }
    if (!Number.isInteger(skip) || skip < 0) {
        throw createError(400, 'O skip deve ser um número inteiro >= 0');
    }

    const options = { skip, orderBy: { id: 'asc' } };
    if (limit > 0) {
        options.take = limit; // limit=0 devolve todos os registros
    }

    if (query.sortBy) {
        if (!fields.includes(query.sortBy)) {
            throw createError(400, `Não é possível ordenar por ${query.sortBy}`);
        }
        const order = query.order === 'desc' ? 'desc' : 'asc';
        options.orderBy = { [query.sortBy]: order };
    }

    if (query.select) {
        options.select = { id: true }; // o id vem sempre
        for (const field of query.select.split(',')) {
            const name = field.trim();
            if (!fields.includes(name)) {
                throw createError(400, `Campo inválido no select: ${name}`);
            }
            options.select[name] = true;
        }
    }

    return options;
}

export { parseId, listOptions };
