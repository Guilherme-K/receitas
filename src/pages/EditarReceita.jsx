import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { buscarReceita, atualizarReceita } from "../services/receitaService.js";
import ReceitaForm from "../components/ReceitaForm.jsx";
import EnviarImagem from "../components/EnviarImagem.jsx";
import Aviso from "../components/Aviso.jsx";

function EditarReceita() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [receita, setReceita] = useState(null);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState(null);

  // Carrega a receita para preencher o formulário
  useEffect(() => {
    buscarReceita(id)
      .then((dados) => setReceita(dados))
      .catch((falha) => setErro(falha));
  }, [id]);

  async function salvar(dados) {
    setSalvando(true);
    setErro(null);
    try {
      await atualizarReceita(id, dados);
      navigate(`/receitas/${id}`); // volta para o detalhe
    } catch (falha) {
      setErro(falha);
      setSalvando(false);
    }
  }

  if (!receita && erro) {
    return <Aviso codigo={erro.codigo} mensagem={erro.message} />;
  }
  if (!receita) return <Aviso codigo="C-01" />;

  return (
    <section className="max-w-2xl">
      <h2 className="mb-4 text-2xl font-bold text-gray-900">Editar receita</h2>
      {salvando && <Aviso codigo="C-02" />}
      {erro && <Aviso codigo={erro.codigo} mensagem={erro.message} />}
      <ReceitaForm
        inicial={receita}
        aoSalvar={salvar}
        textoBotao="Salvar alterações"
      />
      <EnviarImagem id={receita.id} imagemAtual={receita.image} />
    </section>
  );
}

export default EditarReceita;
