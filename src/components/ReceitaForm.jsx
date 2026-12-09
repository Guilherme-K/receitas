import { useState } from "react";

// Texto com 1 item por linha -> lista, sem linhas vazias
function paraLista(texto) {
  return texto
    .split("\n")
    .map((linha) => linha.trim())
    .filter((linha) => linha !== "");
}

// Formulário usado no cadastro e na edição.
// inicial: receita que preenche os campos (vazio no cadastro)
// aoSalvar: recebe os dados no formato da API
function ReceitaForm({ inicial, aoSalvar, textoBotao }) {
  const [form, setForm] = useState({
    name: inicial?.name ?? "",
    cuisine: inicial?.cuisine ?? "",
    difficulty: inicial?.difficulty ?? "Easy",
    prepTimeMinutes: inicial?.prepTimeMinutes ?? 10,
    cookTimeMinutes: inicial?.cookTimeMinutes ?? 10,
    servings: inicial?.servings ?? 2,
    ingredients: inicial?.ingredients?.join("\n") ?? "",
    instructions: inicial?.instructions?.join("\n") ?? "",
    tags: inicial?.tags?.join("\n") ?? "",
  });

  // Um único estado para todos os campos: o name do input diz qual mudou
  function alterar(evento) {
    const { name, value } = evento.target;
    setForm({ ...form, [name]: value });
  }

  function enviar(evento) {
    evento.preventDefault();
    aoSalvar({
      name: form.name.trim(),
      cuisine: form.cuisine.trim(),
      difficulty: form.difficulty,
      prepTimeMinutes: Number(form.prepTimeMinutes),
      cookTimeMinutes: Number(form.cookTimeMinutes),
      servings: Number(form.servings),
      ingredients: paraLista(form.ingredients),
      instructions: paraLista(form.instructions),
      tags: paraLista(form.tags),
    });
  }

  const campo = "w-full rounded border border-gray-300 p-2";
  return (
    <form onSubmit={enviar} className="space-y-4 rounded-lg bg-white p-6 shadow">
      <label className="block">
        Nome
        <input
          name="name"
          value={form.name}
          onChange={alterar}
          required
          className={campo}
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          Cozinha (ex.: Brazilian)
          <input
            name="cuisine"
            value={form.cuisine}
            onChange={alterar}
            className={campo}
          />
        </label>
        <label className="block">
          Dificuldade
          <select
            name="difficulty"
            value={form.difficulty}
            onChange={alterar}
            className={campo}
          >
            <option value="Easy">Easy (fácil)</option>
            <option value="Medium">Medium (média)</option>
            <option value="Hard">Hard (difícil)</option>
          </select>
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block">
          Preparo (min)
          <input
            type="number"
            min="0"
            name="prepTimeMinutes"
            value={form.prepTimeMinutes}
            onChange={alterar}
            className={campo}
          />
        </label>
        <label className="block">
          Cozimento (min)
          <input
            type="number"
            min="0"
            name="cookTimeMinutes"
            value={form.cookTimeMinutes}
            onChange={alterar}
            className={campo}
          />
        </label>
        <label className="block">
          Porções
          <input
            type="number"
            min="1"
            name="servings"
            value={form.servings}
            onChange={alterar}
            className={campo}
          />
        </label>
      </div>
      <label className="block">
        Ingredientes (1 por linha)
        <textarea
          name="ingredients"
          value={form.ingredients}
          onChange={alterar}
          rows="5"
          required
          className={campo}
        />
      </label>
      <label className="block">
        Modo de preparo (1 passo por linha)
        <textarea
          name="instructions"
          value={form.instructions}
          onChange={alterar}
          rows="5"
          required
          className={campo}
        />
      </label>
      <label className="block">
        Tags (1 por linha)
        <textarea
          name="tags"
          value={form.tags}
          onChange={alterar}
          rows="2"
          className={campo}
        />
      </label>
      <button
        type="submit"
        className="rounded bg-emerald-700 px-4 py-2 font-semibold text-white"
      >
        {textoBotao}
      </button>
    </form>
  );
}

export default ReceitaForm;
