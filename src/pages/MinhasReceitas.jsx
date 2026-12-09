import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.js";
import { listarDoAutor } from "../services/receitaService.js";
import { POR_PAGINA } from "../config.js";
import CartaoReceita from "../components/CartaoReceita.jsx";
import Aviso from "../components/Aviso.jsx";

// Receitas do usuário logado (a rota é privada)
function MinhasReceitas() {
  const { user } = useAuth();
  const [receitas, setReceitas] = useState([]);
  const [total, setTotal] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    async function carregar() {
      setCarregando(true);
      setErro(null);
      try {
        const dados = await listarDoAutor(user.id, pagina);
        setReceitas(dados.recipes);
        setTotal(dados.total);
      } catch (falha) {
        setErro(falha);
      } finally {
        setCarregando(false);
      }
    }
    carregar();
  }, [user.id, pagina]);

  const totalPaginas = Math.max(1, Math.ceil(total / POR_PAGINA));

  return (
    <section>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">
          Minhas receitas ({total})
        </h2>
        <Link
          to="/receitas/nova"
          className="rounded bg-emerald-700 px-3 py-1 text-white"
        >
          Nova receita
        </Link>
      </div>
      {carregando && <Aviso codigo="C-01" />}
      {erro && <Aviso codigo={erro.codigo} mensagem={erro.message} />}
      {!carregando && !erro && receitas.length === 0 && (
        <Aviso codigo="V-00" />
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {receitas.map((receita) => (
          <CartaoReceita
            key={receita.id}
            id={receita.id}
            nome={receita.name}
            cozinha={receita.cuisine}
            dificuldade={receita.difficulty}
            imagem={receita.image}
          />
        ))}
      </div>
      <div className="mt-6 flex items-center gap-4">
        <button
          onClick={() => setPagina(pagina - 1)}
          disabled={pagina === 1}
          className="rounded bg-emerald-700 px-3 py-1 text-white disabled:opacity-40"
        >
          Anterior
        </button>
        <span>
          Página {pagina} de {totalPaginas}
        </span>
        <button
          onClick={() => setPagina(pagina + 1)}
          disabled={pagina >= totalPaginas}
          className="rounded bg-emerald-700 px-3 py-1 text-white disabled:opacity-40"
        >
          Próxima
        </button>
      </div>
    </section>
  );
}

export default MinhasReceitas;
