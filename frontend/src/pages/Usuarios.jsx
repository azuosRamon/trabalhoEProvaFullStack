import React, { useState, useEffect, useLayoutEffect } from "react";
import api from "../services/api";
import {useAuth} from "../context/AuthContext";

const Usuarios = () => {
  const {user} =useAuth();
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");

  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [totalItens, setTotalItens] = useState(0);
  const [arrayPaginas, setArrayPaginas] = useState([]);

  const [busca, setBusca] = useState("");
  const [buscaInput, setBuscaInput] = useState("");

  const [novoNome, setNovoNome] = useState("");
  const [novoEmail, setNovoEmail] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [novoRole, setNovoRole] = useState("user");
  const [mostrarCriar, setMostrarCriar] = useState(false);

  const [editandoEmail, setEditandoEmail] = useState(null);
  const [editandoNome, setEditandoNome] = useState("");
  const [editandoRole, setEditandoRole] = useState("user");

  const carregarUsuarios = async () => {
    setLoading(true);
    setErro("");
    try {
      const response = await api.get("/user", {
        params: {
          page: pagina,
          limit: 10,
          busca: busca,
        },
      });

      setUsuarios(response.data.usuarios || response.data || []);

      if (response.data.paginacao) {
        const paginasCalculadas = response.data.paginacao.totalPaginas || 1;
        setTotalPaginas(paginasCalculadas);
        setTotalItens(response.data.paginacao.totalItens || 0);
        setArrayPaginas(
          Array.from(
            { length: paginasCalculadas },
            (valor, index) => index + 1,
          ),
        );
      }
    } catch (err) {
      setErro("Erro ao carregar lista de usuários.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarUsuarios();
  }, [pagina, busca]);

  const handleBuscar = (e) => {
    e.preventDefault();
    setPagina(1);
    setBusca(buscaInput);
  };
  const handleLimparBusca = () => {
    setBuscaInput("");
    setBusca("");
    setPagina(1);
  };

  const handleCriarUsuario = async (e) => {
    e.preventDefault();
    setErro("");
    setSucesso("");
    try {
      await api.post("/user/cadastro", {
        nome: novoNome,
        email: novoEmail,
        password: novaSenha,
        role: novoRole,
      });
      setSucesso("Usuário cadastrado com sucesso!");
      setNovoNome("");
      setNovoEmail("");
      setNovaSenha("");
      setNovoRole("user");
      setMostrarCriar(false);
      carregarUsuarios();
    } catch (err) {
      setErro(err.response?.data?.erro || "Erro ao cadastrar usuário!");
      console.error(err);
    }
  };
  const handleAtualizarUsuario = async (e) => {
    e.preventDefault();
    setErro("");
    setSucesso("");
    try {
      await api.put(`/user/${editandoEmail}`, {
        nome: editandoNome,
        role: editandoRole,
      });
      setSucesso("Usuário atualizado com sucesso!");
      setEditandoEmail(null);
      setEditandoNome("");
      setEditandoRole("user");
      carregarUsuarios();
    } catch (err) {
      setErro(err.response?.data?.erro || "Erro ao atualizar usuário.");
      console.error(err);
    }
  };

  const handleDeletarUsuario = async (email) => {
    const usrAlvo = usuarios.find((u)=> u.email === email);
    if(usrAlvo?.role === "admin" && email !== user?.email){
      setErro("Você não pode excluir outro administrador!");
      return;
    }
    if (window.confirm(`Tem certeza que deseja excluir o usuário ${email}?`)) {
      setErro("");
      setSucesso("");
      try {
        await api.delete(`/user/${email}`);
        setSucesso("Usuário excluído com sucesso!");
        carregarUsuarios();
      } catch (err) {
        setErro(err.response?.data?.erro || "Erro ao excluir usuário.");
        console.error(err);
      }
    }
  };

  return (
    <div className="w-full">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 border-b border-white/10 pb-6 mb-6">
        <div>
          <h1 className="text-lg font-bold leading-tight bg-gradient-to-r from-amber-400 to-yellow-500 bg-clip-text text-transparent">
            Gerenciamento de Usuários
          </h1>
          <p className="text-sm text-gray-400">
            Painel administrativo para controle de usuários e funções.
          </p>
        </div>
        <button
          onClick={() => setMostrarCriar(!mostrarCriar)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-500 px-4 py-2 text-sm font-bold text-white shadow-lg hover:bg-blue-600 transition"
        >
          {mostrarCriar ? "Fechar Form" : "+ Novo Usuário"}
        </button>
      </div>
      {erro && (
        <div className="mb-4 rounded-xl bg-red-500/10 border border-red-500/20 p-4 text-xs font-bold text-red-400">
          {erro}
        </div>
      )}
      {sucesso && (
        <div className="mb-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-4 text-xs font-bold text-emerald-400">
          {sucesso}
        </div>
      )}
      {/* Formulário de Criação (Ocupa toda a largura) */}
      {mostrarCriar && (
        <form
          onSubmit={handleCriarUsuario}
          className="w-full mb-6 p-4 rounded-xl border border-white/10 bg-white/5 space-y-4 animate-fade-in"
        >
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            Cadastrar Novo Usuário
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
                Nome completo
              </label>
              <input
                type="text"
                required
                value={novoNome}
                onChange={(e) => setNovoNome(e.target.value)}
                placeholder="Ex: Ana Souza"
                className="w-full rounded-xl border border-white/10 bg-gray-950 px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-blue-500 transition"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
                E-mail
              </label>
              <input
                type="email"
                required
                value={novoEmail}
                onChange={(e) => setNovoEmail(e.target.value)}
                placeholder="Ex: ana@exemplo.com"
                className="w-full rounded-xl border border-white/10 bg-gray-950 px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-blue-500 transition"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
                Senha
              </label>
              <input
                type="password"
                required
                value={novaSenha}
                onChange={(e) => setNovaSenha(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                className="w-full rounded-xl border border-white/10 bg-gray-950 px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-blue-500 transition"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
                Nível de Acesso (Função)
              </label>
              <select
                value={novoRole}
                onChange={(e) => setNovoRole(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-gray-950 px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-blue-500 transition [&>option]:bg-gray-950"
              >
                <option value="user">Usuário Comum</option>
                <option value="admin">Administrador</option>
              </select>
            </div>
          </div>
          <button
            type="submit"
            className="w-full rounded-xl bg-blue-500 py-2.5 text-xs font-bold text-white shadow-lg hover:bg-blue-600 transition"
          >
            Cadastrar Usuário
          </button>
        </form>
      )}
      {/* Formulário de Edição (Ocupa toda a largura) */}
      {editandoEmail && (
        <form
          onSubmit={handleAtualizarUsuario}
          className="w-full mb-6 p-4 rounded-xl border border-white/10 bg-white/5 space-y-4 animate-fade-in"
        >
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            Editar Usuário ({editandoEmail})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
                Nome completo
              </label>
              <input
                type="text"
                required
                value={editandoNome}
                onChange={(e) => setEditandoNome(e.target.value)}
                placeholder="Nome..."
                className="w-full rounded-xl border border-white/10 bg-gray-950 px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-blue-500 transition"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
                Função / Acesso
              </label>
              <select
                value={editandoRole}
                onChange={(e) => setEditandoRole(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-gray-950 px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-blue-500 transition [&>option]:bg-gray-950"
              >
                <option value="user">Usuário Comum</option>
                <option value="admin">Administrador</option>
              </select>
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <button
              type="button"
              onClick={() => {
                setEditandoEmail(null);
                setEditandoNome("");
                setEditandoRole("user");
              }}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-bold text-white hover:bg-white/10 transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-xl bg-blue-500 px-4 py-2 text-xs font-bold text-white shadow-lg hover:bg-blue-600 transition"
            >
              Salvar Alterações
            </button>
          </div>
        </form>
      )}
      {/* Barra de Pesquisa de Usuários */}
      <form onSubmit={handleBuscar} className="mb-6 flex gap-2">
        <input
          type="text"
          value={buscaInput}
          onChange={(e) => setBuscaInput(e.target.value)}
          placeholder="Pesquisar usuários por nome ou email..."
          className="flex-grow rounded-xl border border-white/10 bg-gray-950 px-4 py-2.5 text-sm text-white outline-none focus:ring-2 focus:ring-blue-500 transition"
        />
        {busca && (
          <button
            type="button"
            onClick={handleLimparBusca}
            className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-bold text-white hover:bg-white/10 transition"
          >
            Limpar
          </button>
        )}
        <button
          type="submit"
          className="rounded-xl bg-blue-500 px-5 py-2.5 text-sm font-bold text-white shadow-lg hover:bg-blue-600 transition"
        >
          Buscar
        </button>
      </form>
      {/* Tabela de Usuários */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full border-4 border-amber-500 border-t-transparent size-10"></div>
        </div>
      ) : usuarios.length === 0 ? (
        <div className="text-center py-20 border border-white/10 rounded-xl bg-white/5">
          <p className="text-sm text-gray-400">Nenhum usuário encontrado.</p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border border-white/10 bg-white/5 animate-fade-in">
            <table className="w-full border-collapse text-left text-sm text-gray-300">
              <thead className="bg-blue-500/30 text-xs font-bold uppercase tracking-wider text-blue-300 border-b border-white/10">
                <tr>
                  <th className="p-4">Nome</th>
                  <th className="p-4">E-mail</th>
                  <th className="p-4">Função</th>
                  <th className="p-4">Data de Criação</th>
                  <th className="p-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {usuarios.map((usr) => (
                  <tr key={usr.email} className="hover:bg-white/5 transition">
                    <td className="p-4 font-bold text-white">{usr.nome}</td>
                    <td className="p-4 text-gray-400">{usr.email}</td>
                    <td className="p-4">
                      <span
                        className={`inline-block rounded-xl px-2.5 py-0.5 text-xs font-bold ${
                          usr.role === "admin"
                            ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                            : "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                        }`}
                      >
                        {usr.role === "admin" ? "Admin" : "Usuário"}
                      </span>
                    </td>
                    <td className="p-4 text-gray-400">
                      {new Date(usr.criadoEm).toLocaleDateString("pt-BR")}
                    </td>
                    <td className="p-4 text-right flex justify-end gap-2">
                      {!(usr.role === "admin" && usr.email !== user?.email) ? (
                        <>
                      <button
                        onClick={() => {
                          setEditandoEmail(usr.email);
                          setEditandoNome(usr.nome);
                          setEditandoRole(usr.role);
                        }}
                        className="rounded-lg border border-white/10 bg-amber-500/10 px-3 py-1 text-xs font-bold text-amber-500 hover:bg-amber-500/20 transition"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleDeletarUsuario(usr.email)}
                        className="rounded-lg bg-red-500/10 border border-red-500/20 px-3 py-1 text-xs font-bold text-red-400 hover:bg-red-500/20 transition"
                      >
                        Excluir
                      </button>
                      </>
                      ): (
                        <span className="text-xs text-gray-500 italic px-3 py-1 border border-white/5 bg-white/5 rounded-lg select-none">
                          Protegido
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* Paginação */}
          {totalPaginas > 1 && (
            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
              <span className="text-xs text-gray-400">
                Página {pagina} de {totalPaginas} (Total: {totalItens} usuários)
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setPagina((p) => Math.max(p - 1, 1))}
                  disabled={pagina === 1}
                  className="rounded-lg border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-white/10 transition disabled:opacity-40"
                >
                  Anterior
                </button>
                {arrayPaginas.map((p) => {
                  return (
                    <button
                      key={p} // <-- Define a chave única necessária para o React
                      onClick={() => setPagina(p)}
                      disabled={pagina === p}
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                        pagina === p
                          ? "bg-amber-600 text-white shadow-md shadow-amber-600/20"
                          : "border border-white/10 bg-white/5 text-gray-300 hover:bg-white/10 hover:text-white cursor-pointer"
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}
                <button
                  onClick={() =>
                    setPagina((p) => Math.min(p + 1, totalPaginas))
                  }
                  disabled={pagina === totalPaginas}
                  className="rounded-lg border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-white/10 transition disabled:opacity-40"
                >
                  Próxima
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Usuarios;
