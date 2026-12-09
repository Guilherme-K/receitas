// Importa as receitas da DummyJSON para o banco.
// Rode com: node prisma/seed.js
import 'dotenv/config';
import { prisma } from '../src/lib/prisma.js';

const SOURCE = 'https://dummyjson.com/recipes?limit=0';

// O autor das receitas importadas: o primeiro ADMIN ativo
const admin = await prisma.user.findFirst({
    where: { role: 'ADMIN', deletedAt: null },
    orderBy: { id: 'asc' }
});
if (!admin) {
    console.error('Crie um usuário ADMIN antes de rodar o seed.');
    process.exit(1);
}

const response = await fetch(SOURCE);
const { recipes } = await response.json();

// Mantém o id da DummyJSON e troca o autor pelo ADMIN
const data = recipes.map((recipe) => ({ ...recipe, userId: admin.id }));

// Apaga as receitas antigas: o seed pode rodar de novo
await prisma.recipe.deleteMany();
const result = await prisma.recipe.createMany({ data });

console.log(`${result.count} receitas importadas. Autor: ${admin.email}`);
await prisma.$disconnect();
