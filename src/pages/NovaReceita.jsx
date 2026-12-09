import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { criarReceita } from "../services/receitaService.js";
import ReceitaForm from "../components/ReceitaForm.jsx";
import Aviso from "../components/Aviso.jsx";

function NovaReceita() {
  const navigate = useNavigate();
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState(null);

  async function salvar(dados) {
    setSalvando(true);
    setErro(null);
    try {
      const receita = await criarReceita(dados);
      navigate(`/receitas/${receita.id}`); // abre a receita criada
    } catch (falha) {
      setErro(falha);
      setSalvando(false);
    }
  }

  return (
    <section className="max-w-2xl">
      <h2 className="mb-4 text-2xl font-bold text-gray-900">Nova receita</h2>
      {salvando && <Aviso codigo="C-02" />}
      {erro && <Aviso codigo={erro.codigo} mensagem={erro.message} />}
      <ReceitaForm aoSalvar={salvar} textoBotao="Criar receita" />
    </section>
  );
}

export default NovaReceita;
