import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

const EditarPerfil = () => {
  const { user } = useAuth();
  const [nome, setNome] = useState(user?.nome || "");
  const [sucesso, setSucesso] = useState("");
  const [erro, setErro] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [enviandoReset, setEnviandoReset] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro("");
    setSucesso("");
    setSubmitting(true);
    try {
      const response = await api.put(`/user/${user?.email}`, { nome });
      setSucesso(response.data.mensagem || "Perfil atualizado com sucesso!");
    } catch (err) {
      setErro(err.response?.data?.erro || "Erro ao atualizar o perfil.");
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSolicitarResetSenha = async () => {
    if (!user?.email) return;
    setErro("");
    setSucesso("");
    setSubmitting(true);
    try {
      const response = await api.post("/user/esqueci-senha", {
        email: user.email,
      });
      setSucesso(
          "E-mail com link de alteração de senha enviado para sua caixa de etrada!",
      );
    } catch (err) {
      setErro(
        err.response?.data?.erro || "Erro ao solicitar alteração de senha.",
      );
      console.error(err);
    } finally {
      setEnviandoReset(false);
    }
  };
  return (
    <div className="w-full p-6 bg-white/5 border border-white/10 rounded-2xl">
      <h1 className="text-xl font-bold leading-tight text-white mb-6 border-b border-white/10 pb-4">
        Editar Meu Perfil
      </h1>
      {erro && (
        <div className="mb-4 rounded-xl bg-red-500/10 border border-red-500/20 p-4 text-xs font-bold text-red-400 animate-fade-in">
          {erro}
        </div>
      )}
      {sucesso && (
        <div className="mb-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-4 text-xs font-bold text-emerald-400 animate-fade-in">
          {sucesso}
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
              Nome Completo
            </label>
            <input
              type="text"
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-gray-950 px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-blue-500 transition"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
              Endereço de E-mail (Não alterável)
            </label>
            <input
              type="email"
              disabled
              value={user?.email || ""}
              className="w-full rounded-xl border border-white/10 bg-gray-950/40 px-3 py-2 text-sm text-gray-500 outline-none cursor-not-allowed"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
              Função / Acesso
            </label>
            <span className="inline-block mt-1 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30 px-3 py-1 text-xs font-bold capitalize">
              {user?.role === "admin" ? "Administrador" : "Membro"}
            </span>
          </div>
        </div>
        {/* Seção de Alteração de Senha */}
        <div className="p-4 rounded-xl border border-white/10 bg-white/5 space-y-3">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            Alteração de Senha
          </h3>
          <p className="text-xs text-gray-400">
            Para redefinir sua senha de acesso de forma segura, clique no botão
            abaixo para enviarmos o link de redefinição para o seu e-mail
            cadastrado.
          </p>
          <button
            type="button"
            onClick={handleSolicitarResetSenha}
            disabled={enviandoReset}
            className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-xs font-bold text-amber-500 hover:bg-amber-500/20 transition disabled:opacity-50"
          >
            {enviandoReset
              ? "Processando..."
              : "Solicitar Redefinição de Senha"}
          </button>
        </div>
        {/* Botões de Ação */}
        <div className="flex gap-4 pt-4 border-t border-white/10">
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-blue-500 py-2.5 text-xs font-bold text-white shadow-lg hover:bg-blue-600 transition disabled:opacity-50"
          >
            {submitting ? "Salvando..." : "Salvar Alterações de Perfil"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditarPerfil;
