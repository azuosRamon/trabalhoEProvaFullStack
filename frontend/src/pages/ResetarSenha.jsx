import React, { useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import api from "../services/api";
import { use } from "react";

const ResetarSenha = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const navigate = useNavigate();

  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [erro, setErro] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro("");
    setSucesso("");
    if (novaSenha !== confirmarSenha) {
      setErro("As senhas não coincidem.");
      return;
    }
    setSubmitting(true);
    try {
      const response = await api.post("/user/resetar-senha", {
        novaSenha,
        token,
      });
      setSucesso(response.data.mensagem || "Senha redefinida com sucesso!");
      setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (err) {
      setErro(
        err.response?.data?.erros
          ? err.response.data.erros.map((e) => e.mensagem).join(",")
          : err.response?.data?.erro || "Erro ao redefinir a senha.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-radial from-slate-900 to-gray-950 px-4 overflow-hidden">
      {/* Luzes decorativas Âmbar */}
      <div className="absolute top-1/4 left-1/4 h-96 w-96 rounded-full bg-amber-500/5 blur-3xl"></div>
      <div className="absolute bottom-1/4 right-1/4 h-96 w-96 rounded-full bg-yellow-500/5 blur-3xl"></div>
      
      {/* Card (Glassmorphism) */}
      <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl">
        {/* Cabeçalho */}
        <div className="text-center">
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-amber-400 to-yellow-500 bg-clip-text text-transparent">
            OmniMarket
          </h1>
          <p className="mt-2 text-sm text-gray-400">
            Defina sua nova senha de acesso
          </p>
        </div>
        {/* Alerta de erro */}
        {erro && (
          <div className="mt-6 flex items-center gap-3 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
            <svg className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span>{erro}</span>
          </div>
        )}
        {/* Alerta de sucesso */}
        {sucesso && (
          <div className="mt-6 flex items-center gap-3 rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-400">
            <svg className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{sucesso}</span>
          </div>
        )}
        {/* Formulário */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {/* Nova Senha */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400">
              Nova Senha
            </label>
            <input
              type="password"
              required
              value={novaSenha}
              onChange={(e) => setNovaSenha(e.target.value)}
              placeholder="Mínimo 8 caracteres (A-z, 0-9, @)"
              className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-gray-500 outline-none transition duration-200 focus:border-amber-500 focus:bg-white/10 focus:ring-2 focus:ring-amber-500/20"
            />
          </div>
          {/* Confirmar Senha */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400">
              Confirmar Nova Senha
            </label>
            <input
              type="password"
              required
              value={confirmarSenha}
              onChange={(e) => setConfirmarSenha(e.target.value)}
              placeholder="Confirme sua senha"
              className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-gray-500 outline-none transition duration-200 focus:border-amber-500 focus:bg-white/10 focus:ring-2 focus:ring-amber-500/20"
            />
          </div>
          <button
            type="submit"
            disabled={submitting || !token}
            className="flex w-full items-center justify-center rounded-lg bg-amber-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-amber-600/20 outline-none transition-all duration-200 hover:bg-amber-500 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50"
          >
            {submitting ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
            ) : (
              'Redefinir Senha'
            )}
          </button>
          {!token && (
            <p className="text-xs text-red-400 text-center font-bold">
              Token de redefinição inválido ou ausente na URL!
            </p>
          )}
        </form>
        {/* Link para voltar ao login */}
        <div className="mt-8 text-center text-sm">
          <Link to="/login" className="font-semibold text-amber-400 hover:text-amber-300 transition">
            Voltar para o Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ResetarSenha;
