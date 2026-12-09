import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { userService } from '../../services/userService';

// Página principal da gestão de usuários: lista e permite excluir
export default function UserList() {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // useEffect não aceita função async diretamente, por isso a função interna
    async function loadUsers() {
      try {
        const data = await userService.list();
        setUsers(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadUsers();
  }, []);

  async function handleDelete(user) {
    if (!window.confirm(`Excluir o usuário ${user.name}?`)) return;
    try {
      await userService.remove(user.id);
      setUsers((prevUsers) => prevUsers.filter((u) => u.id !== user.id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Usuários</h1>
        <Link
          to="/users/new"
          className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Novo usuário
        </Link>
      </div>

      {error && <p className="rounded bg-red-100 p-3 text-red-700">{error}</p>}
      {loading && <p className="text-gray-500">Carregando...</p>}

      {!loading && users.length === 0 && (
        <p className="text-gray-500">Nenhum usuário cadastrado.</p>
      )}

      {!loading && users.length > 0 && (
        <div className="overflow-x-auto rounded border border-gray-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-3">Nome</th>
                <th className="p-3">E-mail</th>
                <th className="p-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-t border-gray-200">
                  <td className="p-3">{user.name}</td>
                  <td className="p-3">{user.email}</td>
                  <td className="space-x-3 p-3 text-right whitespace-nowrap">
                    <Link
                      to={`/users/${user.id}/edit`}
                      className="text-blue-600 hover:underline"
                    >
                      Editar
                    </Link>
                    <button
                      onClick={() => handleDelete(user)}
                      className="text-red-600 hover:underline"
                    >
                      Excluir
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
