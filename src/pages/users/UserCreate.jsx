import { useState } from 'react'; 
import { Link, useNavigate } from 'react-router-dom'; 
import UserForm from '../../components/UserForm'; 
import { userService } from '../../services/userService'; 

export default function UserCreate() { 
  const navigate = useNavigate(); 
  const [error, setError] = useState(null); 

  async function handleSubmit(data) { 
    try { 
      await userService.create(data); 
      navigate('/users'); 
    } catch (err) { 
      setError(err.message || 'Ocorreu um erro ao criar o usuário.'); 
    } 
  } 

  return ( 
    <div className="mx-auto max-w-md space-y-4"> 
      <Link to="/users" className="text-sm text-blue-600 hover:underline">&larr; Voltar</Link> 
      <h1 className="text-2xl font-bold">Novo usuário</h1> 
      {error && <p className="rounded bg-red-100 p-3 text-red-700">{error}</p>} 
      <UserForm onSubmit={handleSubmit} submitLabel="Cadastrar" /> 
    </div> 
  ); 
}
