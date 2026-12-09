import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './App.css';

import Home from './pages/Home';
import Login from './pages/Login';
import MainLayout from './layouts/MainLayout';
import RecipePage from './pages/RecipePage';
import DashBoard from './pages/DashBoardPage';
import ProfilePage from './pages/ProfilePage'; // PERFIL

// CRUD de receitas (roteiro FRONT-END 2)
import Receitas from './pages/Receitas';
import ReceitaDetalhe from './pages/ReceitaDetalhe';
import NovaReceita from './pages/NovaReceita';
import EditarReceita from './pages/EditarReceita';
import MinhasReceitas from './pages/MinhasReceitas';
import NaoEncontrada from './pages/NaoEncontrada';

import UserEdit from './pages/users/UserEdit';
import UserCreate from './pages/users/UserCreate';
import UserList from './pages/users/UserList';

import { AuthProvider } from './contexts/AuthProvider'; // CONTEXTO
import { PublicRoute, PrivateRoute, AdminRoute } from './routes/guards'; // CONTEXTO

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<MainLayout />}>
            {/* Livre: qualquer visitante */}
            <Route path="/" element={<Home />} />
            <Route path="/home" element={<Home />} />
            <Route path="/recipe" element={<RecipePage />} />
            <Route path="/receitas" element={<Receitas />} />
            <Route path="/receitas/:id" element={<ReceitaDetalhe />} />

            {/* Área NÃO logada */}
            <Route element={<PublicRoute />}>
              <Route path="/login" element={<Login />} />
            </Route>

            {/* Área LOGADA */}
            <Route element={<PrivateRoute />}>
              <Route path="/painel" element={<DashBoard />} />
              <Route path="/perfil" element={<ProfilePage />} /> {/* qualquer usuário logado */}

              {/* CRUD de receitas: rotas privadas */}
              <Route path="/receitas/nova" element={<NovaReceita />} />
              <Route path="/receitas/:id/editar" element={<EditarReceita />} />
              <Route path="/minhas-receitas" element={<MinhasReceitas />} />

              {/* Administração de usuários: somente papel ADMIN */}
              <Route element={<AdminRoute />}>
                <Route path="/users" element={<UserList />} />
                <Route path="/users/new" element={<UserCreate />} />
                <Route path="/users/:id/edit" element={<UserEdit />} />
              </Route>
            </Route>

            {/* Rota do site que não existe */}
            <Route path="*" element={<NaoEncontrada />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
