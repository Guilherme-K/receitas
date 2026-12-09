import { useEffect, useState } from "react"; 
import { Link, useNavigate, useParams } from "react-router-dom"; 
import UserForm from "../../components/UserForm"; 
import { userService } from "../../services/userService"; 

export default function UserEdit() { 
  const { id } = useParams(); 
  const navigate = useNavigate(); 
  const [user, setUser] = useState(null); 
  const [error, setError] = useState(""); // Ajustado para iniciar como string vazia

  useEffect(() => { 
    // useEffect não aceita função async diretamente, por isso a função interna 
    async function loadUser() { 
      try { 
        const data = await userService.getById(id); 
        setUser(data.user ?? data);
      } catch (err) { 
        setError(err.message); 
      } 
    } 
    loadUser(); 
  }, [id]); 

  async function handleSubmit(data) { 
    try { 
      await userService.update(id, data); 
      navigate("/users"); // Adicionado aspas
    } catch (err) { 
      setError(err.message); 
    } 
  } 

  return ( 
    <div className="mx-auto max-w-md space-y-4"> 
      <Link to="/users" className="text-sm text-blue-600 hover:underline">&larr; Voltar</Link> 
      <h1 className="text-2xl font-bold">Editar usuário</h1> 
      {error && <p className="rounded bg-red-100 p-3 text-red-700">{error}</p>} 
      {/* key força recriar o formulário quando os dados chegam */} 
      {user && <UserForm key={user.id} initialValues={user} onSubmit={handleSubmit} submitLabel="Atualizar" passwordRequired={false} />}
      
    </div> 
  ); 
}
