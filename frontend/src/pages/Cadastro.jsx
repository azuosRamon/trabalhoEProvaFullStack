import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { use } from "react";

const Cadastro = () => {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { cadastro } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    const result = await cadastro(nome, email, password, role);

    if (result.success) {
      setSuccess("Conta criada com sucesso! Redirecionando para o login...");
      setTimeout(() => {
        navigate("/");
      }, 2500);
    } else {
      setError(result.message);
      setSubmitting(false);
    }
  };

  const regrasSenha = {
    minCharacters: password.length >= 8,
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecial: /[^A-za-z0-9]/.test(password),
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-radial from-slate-900 to-gray-950 px-4 overflow-hidden">
      {/* Luzes decorativas */}
      <div className="absolute top-1/4 right-1/4 h-96 w-96 rounded-full bg-amber-500/5 blur-3xl"></div>
      <div className="absolute bottom-1/4 left-1/4 h-96 w-96 rounded-full bg-yellow-500/5 blur-3xl"></div>
      {/* Card */}
      <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl">
        {/* Cabeçalho */}
        <div className="text-center">
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-amber-400 to-yellow-500 bg-clip-text text-transparent">
            CADASTRO
          </h1>
          <p className="mt-2 text-sm text-gray-400">
            Cadastre-se para gerenciar anúncios e marcas
          </p>
        </div>
        {/* Alerta de erro */}
        {error && (
          <div className="mt-6 flex items-center gap-3 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
            <svg
              className="h-5 w-5 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <span>{error}</span>
          </div>
        )}
        {/* Alerta de sucesso */}
        {success && (
          <div className="mt-6 flex items-center gap-3 rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-400">
            <svg
              className="h-5 w-5 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span>{success}</span>
          </div>
        )}
        {/* Formulário */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {/* Nome */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400">
              Nome Completo
            </label>
            <input
              type="text"
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Seu nome"
              className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none transition duration-200 focus:border-amber-500 focus:bg-white/10 focus:ring-2 focus:ring-amber-500/20"
            />
          </div>
          {/* E-mail */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400">
              Endereço de E-mail
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nome@email.com"
              className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none transition duration-200 focus:border-amber-500 focus:bg-white/10 focus:ring-2 focus:ring-amber-500/20"
            />
          </div>
          {/* Senha */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400">
              Senha
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Digite sua senha de acesso"
              minLength={8}
              className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none transition duration-200 focus:border-amber-500 focus:bg-white/10 focus:ring-2 focus:ring-amber-500/20"
            />

            {/* Checklist de requisitos de senha */}
            <div className="mt-2 space-y-1 bg-white/5 p-3 rounded-lg border border-white/5 text-xs">
              <p className="font-semibold text-gray-400 mb-1.5">
                A senha deve conter:
              </p>

              <div className="flex items-center gap-1.5">
                <span
                  className={
                    regrasSenha.minCharacters
                      ? "text-emerald-400 font-bold"
                      : "text-gray-500"
                  }
                >
                  {regrasSenha.minCharacters ? "✓" : "○"}
                </span>
                <span
                  className={
                    regrasSenha.minCharacters
                      ? "text-emerald-300"
                      : "text-gray-400"
                  }
                >
                  Pelo menos 8 caracteres
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span
                  className={
                    regrasSenha.hasUppercase
                      ? "text-emerald-400 font-bold"
                      : "text-gray-500"
                  }
                >
                  {regrasSenha.hasUppercase ? "✓" : "○"}
                </span>
                <span
                  className={
                    regrasSenha.hasUppercase
                      ? "text-emerald-300"
                      : "text-gray-400"
                  }
                >
                  Uma letra maiúscula (A-Z)
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span
                  className={
                    regrasSenha.hasLowercase
                      ? "text-emerald-400 font-bold"
                      : "text-gray-500"
                  }
                >
                  {regrasSenha.hasLowercase ? "✓" : "○"}
                </span>
                <span
                  className={
                    regrasSenha.hasLowercase
                      ? "text-emerald-300"
                      : "text-gray-400"
                  }
                >
                  Uma letra minúscula (a-z)
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span
                  className={
                    regrasSenha.hasNumber
                      ? "text-emerald-400 font-bold"
                      : "text-gray-500"
                  }
                >
                  {regrasSenha.hasNumber ? "✓" : "○"}
                </span>
                <span
                  className={
                    regrasSenha.hasNumber ? "text-emerald-300" : "text-gray-400"
                  }
                >
                  Pelo menos um número (0-9)
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span
                  className={
                    regrasSenha.hasSpecial
                      ? "text-emerald-400 font-bold"
                      : "text-gray-500"
                  }
                >
                  {regrasSenha.hasSpecial ? "✓" : "○"}
                </span>
                <span
                  className={
                    regrasSenha.hasSpecial
                      ? "text-emerald-300"
                      : "text-gray-400"
                  }
                >
                  Um caractere especial (!, @, #, $, etc.)
                </span>
              </div>
            </div>
          </div>
          {/* Perfil */}
          {/*<div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400">
              Nível de Acesso (Perfil)
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white outline-none transition duration-200 focus:border-amber-500 focus:bg-white/10 focus:ring-2 focus:ring-amber-500/20 [&>option]:bg-gray-950 [&>option]:text-white"
            >
              <option value="user">Usuário Comum (Visualiza e cria seus itens)</option>
            </select>
          </div>*/}
          {/* Botão de Envio */}
          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center rounded-lg bg-amber-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-amber-600/20 outline-none transition-all duration-200 hover:bg-amber-500 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 mt-2"
          >
            {submitting ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
            ) : (
              "Criar Conta"
            )}
          </button>
        </form>
        {/* Link para Login */}
        <div className="mt-6 text-center text-sm text-gray-400">
          Já possui uma conta?{" "}
          <Link
            to="/login"
            className="font-semibold text-amber-400 hover:text-amber-300 transition"
          >
            Entrar
          </Link>
        </div>
        {/* Botão para Voltar ao Catálogo */}
        <div className="mt-6 text-center border-t border-white/5 pt-4">
          <Link to="/" className="text-xs text-gray-400 hover:text-white transition">
            Voltar ao Catálogo
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Cadastro;
