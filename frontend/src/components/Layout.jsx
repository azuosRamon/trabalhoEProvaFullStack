import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Layout = ({ children }) => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };
  const isActive = (path) => location.pathname === path;

  return (
    <div className="min-h-screen bg-gray-950">
      {/* NAVBAR */}
      <header className="sticky top-0 z-40 flex w-full border-b border-white/10 bg-gray-950/80 py-4 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-[85rem] px-4 sm:px-6 lg:px-8">
          <div className="flex w-full items-center justify-between">
            {/* Logo com Degradê Âmbar/Ouro */}
            <Link
              to="/"
              className="text-xl font-extrabold bg-gradient-to-r from-amber-400 to-yellow-500 bg-clip-text text-transparent"
            >
              OmniMarket
            </Link>
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex sm:flex-col sm:items-end">
                <span className="text-sm font-semibold text-white">
                  {user?.nome}
                </span>
                <span className="text-xs text-gray-400 capitalize">
                  {user
                    ? user?.role === "admin"
                      ? "Administrador"
                      : "Membro"
                    : "Visitante"}
                </span>
              </div>
              {/* Botão Mobile Hamburger */}
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/5 p-2 text-gray-400 hover:bg-white/10 hover:text-white sm:hidden cursor-pointer"
                aria-controls="sidebar-navigation"
                aria-label="Toggle navigation"
              >
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>
      {/* LAYOUT PRINCIPAL */}
      <div className="mx-auto max-w-[85rem] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-4 lg:grid-cols-5 py-6">
          {/* SIDEBAR */}
          <aside
            id="sidebar-navigation"
            className={`fixed top-0 start-0 z-[60] h-full w-64 border-e border-white/10 bg-gray-950 p-6 transition-all duration-300 sm:relative sm:top-0 sm:start-0 sm:z-0 sm:h-auto sm:w-auto sm:border-0 sm:bg-transparent sm:p-0 ${
              sidebarOpen
                ? "translate-x-0"
                : "-translate-x-full sm:translate-x-0"
            }`}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4 sm:hidden">
              <span className="font-bold text-white">Menu</span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="text-gray-400 hover:text-white cursor-pointer"
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            <nav
              onClick={() => setSidebarOpen(false)}
              className="mt-6 sm:mt-0 space-y-1.5"
            >
              {/* Link: Showcase (Fundo Âmbar se ativo) */}
              <Link
                to="/"
                className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold transition ${
                  isActive("/")
                    ? "bg-amber-600 text-white shadow-md shadow-amber-600/10"
                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
                  />
                </svg>
                Catálogo
              </Link>
              {/* Link: Usuários (Fundo Âmbar se ativo) */}

              {/* Link: Editar Perfil (Adicione este bloco abaixo) */}
              {user && (
                <Link
                  to="/perfil"
                  className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold transition ${
                    isActive("/perfil")
                      ? "bg-amber-600 text-white shadow-md shadow-amber-600/10"
                      : "text-gray-400 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <svg
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                  Editar Perfil
                </Link>
              )}
              {isAdmin && (
                <Link
                  to="/usuarios"
                  className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold transition ${
                    isActive("/usuarios")
                      ? "bg-amber-600 text-white shadow-md shadow-amber-600/10"
                      : "text-gray-400 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <svg
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                    />
                  </svg>
                  Gerenciar Usuários
                </Link>
              )}
              <hr className="border-white/10 my-4" />
              {user ? (
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-start text-sm font-semibold text-red-400 hover:bg-red-500/10 transition"
                >
                  <svg
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                    />
                  </svg>
                  Sair da Conta
                </button>
              ) : (
                <Link
                  to="/login"
                  className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold text-amber-500 hover:bg-white/5 hover:text-amber-400 transition"
                >
                  <svg
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4"
                    />
                  </svg>
                  Entrar na Conta
                </Link>
              )}
            </nav>
          </aside>
          {/* CONTEÚDO PRINCIPAL */}
          <main className="col-span-1 sm:col-span-3 lg:col-span-4 rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl shadow-xl">
            {children}
          </main>
        </div>
        {/* Backdrop escuro para mobile */}
        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-[50] bg-gray-950/60 backdrop-blur-sm sm:hidden"
          ></div>
        )}
      </div>
    </div>
  );
};

export default Layout;
