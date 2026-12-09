import { useState } from "react";
import { enviarImagem } from "../services/receitaService.js";
import Aviso from "./Aviso.jsx";

// Escolhe uma foto, mostra a prévia e envia para a API
function EnviarImagem({ id, imagemAtual }) {
  const [arquivo, setArquivo] = useState(null);
  const [previa, setPrevia] = useState(imagemAtual);
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState(null);

  function escolher(evento) {
    const escolhido = evento.target.files[0];
    if (!escolhido) return;
    setArquivo(escolhido);
    setPrevia(URL.createObjectURL(escolhido)); // prévia local, antes de enviar
    setAviso(null);
  }

  async function enviar() {
    setEnviando(true);
    try {
      const receita = await enviarImagem(id, arquivo);
      setPrevia(receita.image); // agora a imagem vem da API
      setArquivo(null);
      setAviso({ codigo: "S-02" });
    } catch (falha) {
      setAviso({ codigo: falha.codigo, mensagem: falha.message });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="mt-6 rounded-lg bg-white p-6 shadow">
      <h3 className="mb-2 text-lg font-semibold">Foto da receita</h3>
      {previa && (
        <img
          src={previa}
          alt="Foto da receita"
          className="mb-3 h-48 rounded object-cover"
        />
      )}
      <input
        type="file"
        accept=".jpg,.jpeg,.png,.webp"
        onChange={escolher}
        className="block"
      />
      <button
        type="button"
        onClick={enviar}
        disabled={!arquivo || enviando}
        className="mt-3 rounded bg-emerald-700 px-4 py-2 font-semibold text-white disabled:opacity-40"
      >
        {enviando ? "Enviando..." : "Enviar foto"}
      </button>
      {aviso && <Aviso codigo={aviso.codigo} mensagem={aviso.mensagem} />}
    </div>
  );
}

export default EnviarImagem;
