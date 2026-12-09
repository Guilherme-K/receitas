// Avisos com código, iguais à tabela do roteiro.
const TEXTOS = {
  "C-01": "Carregando receitas...",
  "C-02": "Salvando...",
  "V-00": "Nenhuma receita nesta página.",
  "S-01": "Receita excluída.",
  "S-02": "Foto enviada.",
  "V-40": "Dados inválidos.",
  "A-01": "Login necessário ou inválido.",
  "A-03": "Você não tem permissão para isso.",
  "E-44": "Receita não encontrada.",
  "E-50": "Falha ao falar com a API.",
  "R-44": "Esta página não existe.",
};

// Cor pelo primeiro caractere do código: C=carregando, V=aviso,
// S=sucesso, A=autenticação, E=erro, R=rota.
const CORES = {
  C: "bg-blue-100 text-blue-800",
  V: "bg-amber-100 text-amber-800",
  S: "bg-emerald-100 text-emerald-800",
  A: "bg-orange-100 text-orange-800",
  E: "bg-red-100 text-red-800",
  R: "bg-stone-200 text-stone-700",
};

// codigo: ex. "V-40" | mensagem: texto detalhado vindo da API (opcional)
function Aviso({ codigo, mensagem }) {
  const texto = TEXTOS[codigo] ?? "Ocorreu um aviso.";
  const cor = CORES[String(codigo)[0]] ?? "bg-stone-200 text-stone-700";

  return (
    <div role="status" className={`my-3 rounded p-3 ${cor}`}>
      <strong>{codigo}</strong> {texto}
      {mensagem && <span className="block text-sm">{mensagem}</span>}
    </div>
  );
}

export default Aviso;
