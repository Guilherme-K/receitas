import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { buscarReceita, excluirReceita } from "../services/receitaService.js";
import { useAuth } from "../contexts/AuthContext.js";
import Aviso from "../components/Aviso.jsx";

function ReceitaDetalhe() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const [receita, setReceita] = useState(null);
  const [erro, setErro] = useState(null);

  // Carrega a receita pelo id da URL
  useEffect(() => {
    setReceita(null);
    setErro(null);
    buscarReceita(id)
      .then((dados) => setReceita(dados))
      .catch((falha) => setErro(falha));
  }, [id]);

  async function excluir() {
    if (!window.confirm(`Excluir a receita "${receita.name}"?`)) return;
    try {
      await excluirReceita(id);
      navigate("/receitas", { state: { aviso: "S-01" } }); // a lista mostra o aviso
    } catch (falha) {
      setErro(falha);
    }
  }

  if (!receita && erro) {
    return <Aviso codigo={erro.codigo} mensagem={erro.message} />;
  }
  if (!receita) return <Aviso codigo="C-01" />;

  // Só o autor da receita ou um ADMIN vê os botões Editar e Excluir
  const podeAlterar =
    user !== null && (user.id === receita.userId || isAdmin);

  return (
    <article className="rounded-lg bg-white p-6 shadow">
      {erro && <Aviso codigo={erro.codigo} mensagem={erro.message} />}
      {receita.image && (
        <img
          src={receita.image}
          alt={receita.name}
          className="mb-4 h-64 w-full rounded object-cover"
        />
      )}
      <h2 className="text-2xl font-bold text-gray-900">{receita.name}</h2>
      <p className="text-gray-600">
        {receita.cuisine} · {receita.difficulty}
      </p>
      <p className="mt-2 text-sm text-gray-600">
        Preparo: {receita.prepTimeMinutes} min · Cozimento:{" "}
        {receita.cookTimeMinutes} min · Porções: {receita.servings}
      </p>

      <h3 className="mt-4 font-semibold">Ingredientes</h3>
      <ul className="list-disc pl-6">
        {receita.ingredients.map((item, posicao) => (
          <li key={posicao}>{item}</li>
        ))}
      </ul>

      <h3 className="mt-4 font-semibold">Modo de preparo</h3>
      <ol className="list-decimal pl-6">
        {receita.instructions.map((passo, posicao) => (
          <li key={posicao}>{passo}</li>
        ))}
      </ol>

      {receita.tags?.length > 0 && (
        <p className="mt-4 text-sm text-gray-600">
          Tags: {receita.tags.join(", ")}
        </p>
      )}

      {podeAlterar && (
        <div className="mt-6 flex gap-3">
          <Link
            to={`/receitas/${id}/editar`}
            className="rounded bg-emerald-700 px-3 py-1 text-white"
          >
            Editar
          </Link>
          <button
            onClick={excluir}
            className="rounded bg-red-700 px-3 py-1 text-white"
          >
            Excluir
          </button>
        </div>
      )}

      <Link
        to="/receitas"
        className="mt-4 inline-block font-semibold text-emerald-700"
      >
        Voltar para a lista
      </Link>
    </article>
  );
}

export default ReceitaDetalhe;
