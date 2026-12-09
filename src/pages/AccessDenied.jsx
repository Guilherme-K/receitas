import { Link } from "react-router-dom";

export default function AccessDenied() {
  return (
    <main className="mx-auto max-w-lg space-y-4 rounded border border-amber-200 bg-amber-50 p-6">
      <h1 className="text-2xl font-bold text-amber-900">Acesso negado</h1>
      <p className="text-amber-800">
        Seu usuário não tem permissão para acessar esta página.
      </p>
      <Link to="/painel" className="inline-block text-blue-700 hover:underline">
        Voltar ao painel
      </Link>
    </main>
  );
}
