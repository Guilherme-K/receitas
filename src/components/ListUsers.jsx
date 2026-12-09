import { useEffect, useState } from 'react';

import ItemCard from "./ItemCard";

import { userService } from '../services/userService.js';

function ListUsers() { // NOVO nome 
  const [users, setUsers] = useState([]); // NOVO STATE

  // hook useEffect -> carrega automaticamente ao renderizar
  useEffect(() => {
      async function fetchData() {
        const data = await userService.list(); // NOVO
        setUsers(data || []); // NOVO
      }
      fetchData();
  }, [])

  // Dados vindos do backend

  // mock de dados
  const items = [
    { id: 1, name: "Notebook", info: "Modelo 2026" },
    { id: 2, name: "Monitor", info: "Wild 30" }
  ];

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Usuários</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {users.map((item) => (
          <ItemCard
            key={item.id}
            name={item.name}
            info={`${item.email}`}
          />
        ))}
      </div>
    </div>
  );
}
export default ListUsers; // NOVO