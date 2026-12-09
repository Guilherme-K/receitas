import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { listarReceitas } from "../services/receitaService.js";
import { POR_PAGINA } from "../config.js";
import CartaoReceita from "../components/CartaoReceita.jsx";
import Aviso from "../components/Aviso.jsx";

function Receitas() {
  const location = useLocation();
  const aviso = location.state?.aviso; // ex.: S-01 depois de excluir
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
        const dados = await listarReceitas(pagina);
        setReceitas(dados.recipes);
        setTotal(dados.total);
      } catch (falha) {
        setErro(falha);
      } finally {
        setCarregando(false);
      }
    }
    carregar();
  }, [pagina]);

  const totalPaginas = Math.max(1, Math.ceil(total / POR_PAGINA));

  return (
    <section>
      <h2 className="mb-4 text-2xl font-bold text-gray-900">Receitas</h2>
      {aviso && <Aviso codigo={aviso} />}
      {carregando && <Aviso codigo="C-01" />}
      {erro && <Aviso codigo={erro.codigo} mensagem={erro.message} />}
      {!carregando && !erro && receitas.length === 0 && <Aviso codigo="V-00" />}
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

export default Receitas;
