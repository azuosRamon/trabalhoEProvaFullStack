import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  Outlet,
} from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Cadastro from "./pages/Cadastro";
import DetalheVeiculo from "./pages/DetalheVeiculo";
import FormVeiculo from "./pages/FormVeiculo";
import FormMarca from "./pages/FormMarca";
import Usuarios from "./pages/Usuarios";
import EsqueciSenha from "./pages/EsqueciSenha";
import ResetarSenha from "./pages/ResetarSenha";
import EditarPerfil from "./pages/EditarPerfil";

const LayoutProtegido = () => (
  <ProtectedRoute>
    <Layout>
      <Outlet />
    </Layout>
  </ProtectedRoute>
);

const LayoutProtegidoAdmin = () => (
  <ProtectedRoute requireAdmin={true}>
    <Layout>
      <Outlet />
    </Layout>
  </ProtectedRoute>
);

const LayoutPublico = () =>(
  <Layout  >
    <Outlet />
  </Layout>
);

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className=" min-h-screen bg-gray-950 text-gray-100 selection:bg-blue-500 selection:text-white">
          <Routes>
            {/* rotas publicas */}
            <Route path="/login" element={<Login />} />
            <Route path="/cadastro" element={<Cadastro />} />
            <Route path="/esqueci-senha" element={<EsqueciSenha />} />
            <Route path="/resetar-senha" element={<ResetarSenha />} />

            {/* Rotas publicas */}
            <Route element={<LayoutPublico/>}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/veiculos/:id" element={<DetalheVeiculo />} />
            </Route>
            {/* rotas protegidas */}
            <Route element={<LayoutProtegido />}>
              <Route path="/perfil" element={<EditarPerfil/>}/>
              <Route path="/veiculos/novo" element={<FormVeiculo />} />
              <Route path="/veiculos/editar/:id" element={<FormVeiculo />} />
              {/* rotas de cadastro e edicao de marcas */}
              <Route path="/marcas/novo" element={<FormMarca />} />
              <Route path="/marcas/editar/:id" element={<FormMarca />} />

              {/* pagina individual de veiculos - ta aqui devido a forma de procura no endereco */}
            </Route>

            {/* rotas protegidas de admin*/}
            <Route element={<LayoutProtegidoAdmin />}>
              <Route path="/usuarios" element={<Usuarios />} />
            </Route>

            {/* rotas padrao para caminhos invalidos*/}

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
