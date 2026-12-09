// Testes automáticos do recurso de receitas da api-completa.
//
// Requisitos: Node.js 20 ou mais novo (usa fetch, FormData e Blob nativos).
// Não precisa instalar nada.
//
// Uso (com a API rodando):
//   ADMIN_EMAIL=admin@exemplo.com ADMIN_SENHA=12345678 node testar_receitas.js
//
// Variáveis opcionais:
//   API_URL   endereço da API (padrão: http://localhost:5000/api)
//
// O script cria 2 usuários comuns de teste, faz as receitas de teste,
// confere cada rota e, no fim, exclui (exclusão lógica) o que criou.
// Saída: código 0 se tudo passou, 1 se algum teste falhou.

const API_URL = (process.env.API_URL || 'http://localhost:5000/api').replace(/\/$/, '');
const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_SENHA = process.env.ADMIN_SENHA;

if (!ADMIN_EMAIL || !ADMIN_SENHA) {
    console.error('Informe o ADMIN: ADMIN_EMAIL=... ADMIN_SENHA=... node testar_receitas.js');
    process.exit(2);
}

// ---------- mini executor de testes ----------
let passou = 0;
const falhas = [];
let secao = '';

function grupo(nome) {
    secao = nome;
    console.log(`\n== ${nome}`);
}

function confere(descricao, condicao, detalhe = '') {
    if (condicao) {
        passou++;
        console.log(`  ok    ${descricao}`);
    } else {
        falhas.push(`${secao} › ${descricao}${detalhe ? ` (${detalhe})` : ''}`);
        console.log(`  FALHA ${descricao}${detalhe ? `  → ${detalhe}` : ''}`);
    }
}

// Faz o pedido e devolve { status, body } (body = JSON ou texto)
async function pedir(metodo, caminho, { token, json, form } = {}) {
    const headers = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    let body;
    if (json !== undefined) {
        headers['Content-Type'] = 'application/json';
        body = JSON.stringify(json);
    } else if (form) {
        body = form;
    }
    const url = caminho.startsWith('http') ? caminho : `${API_URL}${caminho}`;
    const resposta = await fetch(url, { method: metodo, headers, body });
    const texto = await resposta.text();
    let dados = texto;
    try { dados = JSON.parse(texto); } catch { /* não é JSON */ }
    return { status: resposta.status, body: dados, headers: resposta.headers };
}

const statusIs = (r, esperado) => [r.status === esperado, `status ${r.status}, esperado ${esperado}`];

// ---------- dados de teste ----------
const marca = Date.now();
const SENHA = 'Teste12345';
const usuarioA = { name: 'Autor Teste', email: `autor.${marca}@teste.local`, password: SENHA };
const usuarioB = { name: 'Outro Teste', email: `outro.${marca}@teste.local`, password: SENHA };

const receitaValida = {
    name: `Bolo de cenoura ${marca}`,
    ingredients: ['3 cenouras', '3 ovos', '2 xicaras de farinha'],
    instructions: ['Bata tudo no liquidificador', 'Asse por 40 minutos'],
    prepTimeMinutes: 15,
    cookTimeMinutes: 40,
    servings: 8,
    difficulty: 'Easy',
    cuisine: 'Brazilian',
    tags: ['Cake', `Tag${marca}`],
    mealType: ['Dessert'],
    // campos que a API deve IGNORAR:
    rating: 5,
    reviewCount: 99,
    userId: 999999,
    image: 'http://exemplo.com/falsa.jpg'
};

// PNG 1x1 válido
const PNG = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
    'base64'
);

function formulario(campo, nomeArquivo, bytes, tipo) {
    const form = new FormData();
    form.append(campo, new Blob([bytes], { type: tipo }), nomeArquivo);
    return form;
}

async function login(email, senha) {
    const r = await pedir('POST', '/users/login', { json: { email, password: senha } });
    return r.status === 200 ? r.body : null;
}

// ---------- testes ----------
async function main() {
    console.log(`API: ${API_URL}`);
    const criadas = []; // ids de receitas para limpar no fim
    const criados = []; // ids de usuários de teste

    grupo('Preparação');
    const ping = await pedir('GET', '/recipes?limit=1').catch((e) => ({ status: 0, body: e.message }));
    if (ping.status === 0) {
        console.error(`  Não foi possível falar com a API em ${API_URL}: ${ping.body}`);
        process.exit(2);
    }
    confere('GET /recipes responde 200', ping.status === 200, `status ${ping.status}`);

    const admin = await login(ADMIN_EMAIL, ADMIN_SENHA);
    confere('login do ADMIN', admin?.token, 'confira ADMIN_EMAIL e ADMIN_SENHA');
    confere('o usuário informado é ADMIN', admin?.user?.role === 'ADMIN', `role ${admin?.user?.role}`);
    if (!admin?.token) return finalizar(criadas, criados, null);

    for (const u of [usuarioA, usuarioB]) {
        const r = await pedir('POST', '/users', { json: u });
        confere(`cria o usuário ${u.email}`, r.status === 201, `status ${r.status}`);
        if (r.body?.id) criados.push(r.body.id);
    }
    const a = await login(usuarioA.email, SENHA);
    const b = await login(usuarioB.email, SENHA);
    confere('login dos 2 usuários de teste', a?.token && b?.token);
    if (!a?.token || !b?.token) return finalizar(criadas, criados, admin.token);

    // ----- leitura e paginação
    grupo('Lista, paginação, select e ordenação');
    let r = await pedir('GET', '/recipes');
    confere('formato { recipes, total, skip, limit }',
        Array.isArray(r.body?.recipes) && Number.isInteger(r.body?.total)
        && r.body?.skip === 0 && Number.isInteger(r.body?.limit));
    confere('padrão: no máximo 30 receitas', r.body.recipes.length <= 30);
    confere('limit = quantas vieram', r.body.limit === r.body.recipes.length);
    confere('sem o campo deletedAt', r.body.recipes.every((x) => !('deletedAt' in x)));
    const total = r.body.total;

    r = await pedir('GET', '/recipes?limit=2&skip=1&select=name,rating');
    confere('limit=2 traz 2 receitas', r.body.recipes?.length === Math.min(2, Math.max(total - 1, 0)));
    confere('skip=1 volta no campo skip', r.body.skip === 1);
    confere('select traz só id, name e rating',
        r.body.recipes.every((x) => Object.keys(x).sort().join() === 'id,name,rating'),
        JSON.stringify(r.body.recipes?.[0]));

    r = await pedir('GET', '/recipes?limit=0&select=name');
    confere('limit=0 devolve todas', r.body.recipes?.length === total, `${r.body.recipes?.length} de ${total}`);

    r = await pedir('GET', '/recipes?limit=0&select=rating&sortBy=rating&order=desc');
    const notas = r.body.recipes?.map((x) => x.rating) ?? [];
    confere('sortBy=rating&order=desc ordena', notas.every((n, i) => i === 0 || notas[i - 1] >= n));

    r = await pedir('GET', '/recipes?limit=0&select=name&sortBy=id&order=desc');
    const ids = r.body.recipes?.map((x) => x.id) ?? [];
    confere('sortBy=id&order=desc ordena (usado pelo front-end)', r.status === 200
        && ids.every((n, i) => i === 0 || ids[i - 1] > n), `status ${r.status}`);

    r = await pedir('GET', '/recipes?limit=0&select=name');
    const idsAsc = r.body.recipes?.map((x) => x.id) ?? [];
    confere('sem sortBy, ordem por id crescente', idsAsc.every((n, i) => i === 0 || idsAsc[i - 1] < n));

    for (const [query, desc] of [
        ['sortBy=password', 'sortBy com campo proibido'],
        ['select=name,password', 'select com campo proibido'],
        ['limit=-1', 'limit negativo'],
        ['skip=abc', 'skip que não é número']
    ]) {
        r = await pedir('GET', `/recipes?${query}`);
        confere(`${desc} → 400`, ...statusIs(r, 400));
    }

    grupo('Receita por id');
    r = await pedir('GET', '/recipes/abc');
    confere('/recipes/abc → 400', ...statusIs(r, 400));
    r = await pedir('GET', '/recipes/0');
    confere('/recipes/0 → 400', ...statusIs(r, 400));
    r = await pedir('GET', '/recipes/99999999');
    confere('/recipes/99999999 → 404', ...statusIs(r, 404));
    confere('erro no formato { error }', typeof r.body?.error === 'string');

    // ----- criar
    grupo('POST /recipes');
    r = await pedir('POST', '/recipes', { json: receitaValida });
    confere('sem token → 401', ...statusIs(r, 401));
    r = await pedir('POST', '/recipes', { token: a.token, json: { name: 'Sem listas' } });
    confere('sem ingredientes/instruções → 400', ...statusIs(r, 400));
    r = await pedir('POST', '/recipes', { token: a.token, json: { ingredients: ['a'], instructions: ['b'] } });
    confere('sem name → 400', ...statusIs(r, 400));
    r = await pedir('POST', '/recipes', {
        token: a.token, json: { name: 'X', ingredients: 'texto', instructions: ['b'] }
    });
    confere('ingredients que não é lista → 400', ...statusIs(r, 400));
    r = await pedir('POST', '/recipes', {
        token: a.token, json: { name: 'X', ingredients: ['a'], instructions: ['b'], servings: 'dez' }
    });
    confere('servings que não é inteiro → 400', ...statusIs(r, 400));

    r = await pedir('POST', '/recipes', { token: a.token, json: receitaValida });
    confere('receita válida → 201', ...statusIs(r, 201));
    const receita = r.body;
    if (receita?.id) criadas.push(receita.id);
    confere('autor = usuário do token (userId enviado ignorado)', receita?.userId === a.user.id,
        `userId ${receita?.userId}`);
    confere('rating e reviewCount enviados são ignorados', receita?.rating === 0 && receita?.reviewCount === 0);
    confere('image enviada no corpo é ignorada', receita?.image === null, `image ${receita?.image}`);
    confere('listas gravadas como listas', JSON.stringify(receita?.ingredients) === JSON.stringify(receitaValida.ingredients));

    r = await pedir('POST', '/recipes', {
        token: b.token, json: { name: `Simples ${marca}`, ingredients: ['a'], instructions: ['b'] }
    });
    confere('tags e mealType vazios quando não enviados', r.status === 201
        && Array.isArray(r.body.tags) && r.body.tags.length === 0 && r.body.mealType?.length === 0);
    if (r.body?.id) criadas.push(r.body.id);
    const receitaB = r.body;

    r = await pedir('GET', `/recipes/${receita.id}`);
    confere('GET da receita criada → 200', ...statusIs(r, 200));
    r = await pedir('GET', '/recipes');
    confere('total da lista aumentou 2', r.body.total === total + 2, `${r.body.total} vs ${total + 2}`);

    // ----- filtros
    grupo('Busca, tags, tipo de refeição e autor');
    r = await pedir('GET', `/recipes/search?q=${marca}`);
    confere('search encontra pelo nome', r.body.total === 2, `total ${r.body.total}`);
    r = await pedir('GET', `/recipes/search?q=bolo de cenoura ${marca}`.replaceAll(' ', '%20'));
    confere('search não diferencia maiúsculas', r.body.total === 1, `total ${r.body.total}`);
    r = await pedir('GET', '/recipes/tags');
    confere('/tags devolve lista com a tag nova', Array.isArray(r.body) && r.body.includes(`Tag${marca}`));
    confere('/tags sem repetição', Array.isArray(r.body) && new Set(r.body).size === r.body.length);
    confere('/tags em ordem alfabética', Array.isArray(r.body)
        && r.body.every((t, i) => i === 0 || r.body[i - 1] <= t));
    r = await pedir('GET', `/recipes/tag/tag${marca}`);
    confere('/tag/:tag sem diferenciar maiúsculas', r.body.total === 1, `total ${r.body.total}`);
    r = await pedir('GET', `/recipes/tag/naoexiste${marca}`);
    confere('/tag inexistente → lista vazia', r.status === 200 && r.body.total === 0);
    r = await pedir('GET', '/recipes/meal-type/dessert?limit=0&select=mealType');
    confere('/meal-type/dessert inclui a receita nova',
        r.body.recipes?.some((x) => x.id === receita.id));
    r = await pedir('GET', `/recipes/user/${a.user.id}`);
    confere('/user/:userId só com as do autor', r.body.total === 1
        && r.body.recipes.every((x) => x.userId === a.user.id), `total ${r.body.total}`);
    r = await pedir('GET', '/recipes/user/abc');
    confere('/user/abc → 400', ...statusIs(r, 400));

    // ----- alterar
    grupo('PATCH /recipes/:id');
    r = await pedir('PATCH', `/recipes/${receita.id}`, { json: { servings: 2 } });
    confere('sem token → 401', ...statusIs(r, 401));
    r = await pedir('PATCH', `/recipes/${receita.id}`, { token: b.token, json: { servings: 2 } });
    confere('outro usuário → 403', ...statusIs(r, 403));
    r = await pedir('PATCH', `/recipes/${receita.id}`, {
        token: a.token, json: { servings: 10, difficulty: 'Medium', userId: b.user.id }
    });
    confere('autor → 200 com os dados novos', r.status === 200 && r.body.servings === 10
        && r.body.difficulty === 'Medium', `status ${r.status}`);
    confere('PATCH não troca o autor', r.body.userId === a.user.id);
    r = await pedir('PATCH', `/recipes/${receita.id}`, { token: admin.token, json: { cuisine: 'Brasileira' } });
    confere('ADMIN → 200', r.status === 200 && r.body.cuisine === 'Brasileira', `status ${r.status}`);
    r = await pedir('PATCH', `/recipes/${receita.id}`, { token: a.token, json: { tags: 'texto' } });
    confere('tipo errado → 400', ...statusIs(r, 400));
    r = await pedir('PATCH', '/recipes/99999999', { token: a.token, json: { servings: 2 } });
    confere('receita inexistente → 404', ...statusIs(r, 404));

    // ----- upload
    grupo('POST /recipes/:id/image');
    const caminhoImg = `/recipes/${receita.id}/image`;
    r = await pedir('POST', caminhoImg, { form: formulario('image', 'foto.png', PNG, 'image/png') });
    confere('sem token → 401', ...statusIs(r, 401));
    r = await pedir('POST', caminhoImg, {
        token: b.token, form: formulario('image', 'foto.png', PNG, 'image/png')
    });
    confere('outro usuário → 403', ...statusIs(r, 403));
    r = await pedir('POST', caminhoImg, {
        token: a.token, form: formulario('image', 'nota.txt', Buffer.from('oi'), 'text/plain')
    });
    confere('arquivo .txt → 400', ...statusIs(r, 400));
    r = await pedir('POST', caminhoImg, {
        token: a.token, form: formulario('foto', 'foto.png', PNG, 'image/png')
    });
    confere('campo com outro nome → 400', ...statusIs(r, 400));
    r = await pedir('POST', caminhoImg, {
        token: a.token, form: formulario('image', 'grande.jpg', Buffer.alloc(2 * 1024 * 1024 + 10), 'image/jpeg')
    });
    confere('arquivo acima de 2 MB → 400', ...statusIs(r, 400));
    r = await pedir('POST', caminhoImg, { token: a.token, form: new FormData() });
    confere('sem arquivo → 400', ...statusIs(r, 400));

    r = await pedir('POST', caminhoImg, {
        token: a.token, form: formulario('image', 'foto.png', PNG, 'image/png')
    });
    confere('imagem PNG → 200', ...statusIs(r, 200));
    const url1 = r.body?.image;
    confere('image com a URL de /uploads/recipes/', typeof url1 === 'string'
        && url1.includes('/uploads/recipes/recipe-'), `image ${url1}`);
    if (url1) {
        const img = await fetch(url1);
        confere('a URL da imagem abre (express.static)', img.status === 200, `status ${img.status}`);
    }
    r = await pedir('POST', caminhoImg, {
        token: admin.token, form: formulario('image', 'foto.webp', PNG, 'application/octet-stream')
    });
    confere('ADMIN envia WebP (aceito pela extensão) → 200', ...statusIs(r, 200));
    if (url1) {
        const antiga = await fetch(url1);
        confere('a imagem antiga foi apagada do disco', antiga.status === 404, `status ${antiga.status}`);
    }

    // ----- excluir
    grupo('DELETE /recipes/:id');
    r = await pedir('DELETE', `/recipes/${receita.id}`);
    confere('sem token → 401', ...statusIs(r, 401));
    r = await pedir('DELETE', `/recipes/${receita.id}`, { token: b.token });
    confere('outro usuário → 403', ...statusIs(r, 403));
    r = await pedir('DELETE', `/recipes/${receita.id}`, { token: a.token });
    confere('autor → 200', ...statusIs(r, 200));
    confere('resposta com isDeleted e deletedOn', r.body?.isDeleted === true
        && !Number.isNaN(Date.parse(r.body?.deletedOn)));
    r = await pedir('GET', `/recipes/${receita.id}`);
    confere('GET depois do DELETE → 404', ...statusIs(r, 404));
    r = await pedir('DELETE', `/recipes/${receita.id}`, { token: a.token });
    confere('DELETE de novo → 404', ...statusIs(r, 404));
    r = await pedir('PATCH', `/recipes/${receita.id}`, { token: a.token, json: { servings: 1 } });
    confere('PATCH da excluída → 404', ...statusIs(r, 404));
    r = await pedir('GET', `/recipes/search?q=${marca}`);
    confere('excluída some da busca', r.body.total === 1, `total ${r.body.total}`);
    r = await pedir('GET', `/recipes/tag/tag${marca}`);
    confere('excluída some do filtro por tag', r.body.total === 0, `total ${r.body.total}`);
    r = await pedir('DELETE', `/recipes/${receitaB.id}`, { token: admin.token });
    confere('ADMIN exclui receita de outro → 200', ...statusIs(r, 200));

    return finalizar(criadas, criados, admin.token);
}

// Limpa o que sobrou e mostra o resumo
async function finalizar(criadas, criados, tokenAdmin) {
    if (tokenAdmin) {
        for (const id of criadas) {
            await pedir('DELETE', `/recipes/${id}`, { token: tokenAdmin });
        }
        for (const id of criados) {
            await pedir('DELETE', `/users/${id}`, { token: tokenAdmin });
        }
    }
    console.log(`\nResultado: ${passou} ok, ${falhas.length} falha(s)`);
    for (const f of falhas) console.log(`  - ${f}`);
    process.exit(falhas.length ? 1 : 0);
}

main().catch((erro) => {
    console.error('\nErro inesperado no script:', erro);
    process.exit(2);
});
