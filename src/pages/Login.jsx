import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import Aviso from "../components/Aviso.jsx";
function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState(null);
  async function handleSubmit(event) {
    // bloqueia o comportamento padrão do evento.
    event.preventDefault();
    setErro(null);
    try {
      // O contexto atualiza o usuário e escolhe a área inicial pelo papel.
      const user = await login(email, senha);
      navigate(user.role === "ADMIN" ? "/users" : "/painel", { replace: true });
    } catch (falha) {
      setErro(falha);
    }
  }
  return (
    <form className="max-w-sm mx-auto mt-10 space-y-4" onSubmit={handleSubmit}>
      {erro?.codigo && <Aviso codigo={erro.codigo} mensagem={erro.message} />}
      {erro && !erro.codigo && (
        <p className="rounded bg-red-100 p-3 text-red-700">{erro.message}</p>
      )}
      <input
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="E-mail"
        className="w-full border p-2 rounded"
        required
      />
      <input
        type="password"
        value={senha}
        onChange={(ev) => setSenha(ev.target.value)}
        placeholder="Senha"
        className="w-full border p-2 rounded"
        required
      />

      <button
        type="submit"
        className="w-full bg-blue-600 text-white p-2 rounded"
      >
        Entrar
      </button>
    </form>
  );
}

export default Login;
