import { useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { userService } from "../services/userService";
import UserForm from "../components/UserForm";
import Avatar from "../components/Avatar";
// Perfil do usuário logado: visualizar e editar os próprios dados.
export default function ProfilePage() {
  const { user: loggedUser, updateUser } = useAuth();
  const [profile, setProfile] = useState(null); // dados vindos do backend
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isEditing, setIsEditing] = useState(false); // modo visualizar x editar
  useEffect(() => {
    // useEffect não aceita função async diretamente, por isso a função interna
    async function loadProfile() {
      try {
        const data = await userService.getById(loggedUser.id);
        setProfile(data.user);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, [loggedUser.id]);
  async function handleSubmit(data) {
    setError("");
    setSuccess("");
    try {
      await userService.update(profile.id, data);
      // Atualiza a tela com os dados novos (a senha nunca é exibida)
      const visible = { ...data };
      delete visible.password;
      const updated = { ...profile, ...visible };
      setProfile(updated);
      // Atualiza o contexto: o menu passa a mostrar o nome/imagem novos
      updateUser({
        name: updated.name,
        email: updated.email,
        avatarUrl: updated.avatarUrl,
      });
      setIsEditing(false);
      setSuccess("Perfil atualizado com sucesso.");
    } catch (err) {
      setError(err.message);
    }
  }
  function startEditing() {
    setSuccess("");
    setIsEditing(true);
  }
  if (loading) return <p className="text-gray-500">Carregando...</p>;
  return (
    <div className="mx-auto max-w-md space-y-4">
      <h1 className="text-2xl font-bold">Meu perfil</h1>
      {error && <p className="rounded bg-red-100 p-3 text-red-700">{error}</p>}
      {success && (
        <p className="rounded bg-green-100 p-3 text-green-700">{success}</p>
      )}
      {profile && !isEditing && (
        <section className="flex items-center gap-4 rounded border border-gray-200 p-4">
          {/* avatarUrl ainda não existe no backend:
 sem ele, aparece a imagem padrão */}
          <Avatar src={profile.avatarUrl} name={profile.name} size="lg" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-lg font-semibold">{profile.name}</p>
            <p className="truncate text-gray-600">{profile.email}</p>
            <span
              className="mt-1 inline-block rounded bg-gray-100 px-2 py-0.5
 text-xs text-gray-700"
            >
              {profile.role ?? loggedUser.role}
            </span>
          </div>
          <button
            onClick={startEditing}
            className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          >
            Editar
          </button>
        </section>
      )}
      {profile && isEditing && (
        <UserForm
          initialValues={profile}
          onSubmit={handleSubmit}
          submitLabel="Salvar"
          passwordRequired={false}
          onCancel={() => setIsEditing(false)}
        />
      )}
    </div>
  );
}
