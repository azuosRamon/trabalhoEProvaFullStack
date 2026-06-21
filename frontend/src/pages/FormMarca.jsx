import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import api from "../services/api";

const FormMarca = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [nome, setNome] = useState("");
  const [categoria, setCategoria] = useState("");
  const [anoOrigem, setAnoOrigem] = useState("");
  const [descricao, setDescricao] = useState("");
  const [recursos, setRecursos] = useState([]);
  const [novoRecurso, setNovoRecurso] = useState("");

  const [capa, setCapa] = useState(null);

  const [loading, setLoading] = useState(false);
  const [carregandoDados, setCarregandoDados] = useState(isEdit);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");

  useEffect(() => {
    if (isEdit) {
      const obterDados = async () => {
        try {
          const response = await api.get(`/marcas/${id}`);
          const m = response.data;

          setNome(m.nome || "");
          setCategoria(m.categoria || "");
          setAnoOrigem(m.anoOrigem || "");
          setDescricao(m.descricao || "");
          setRecursos(m.recursos || []);
        } catch (err) {
          setErro("Erro ao carregar dados da marca.");
          console.error(err);
        } finally {
          setCarregandoDados(false);
        }
      };
      obterDados();
    }
  }, [id, isEdit]);

  const handleAddRecurso = (e) => {
    e.preventDefault();
    if (novoRecurso.trim() && !recursos.includes(novoRecurso.trim())) {
      setRecursos([...recursos, novoRecurso.trim()]);
      setNovoRecurso("");
    }
  };

  const handleRemoveRecurso = (indexToRemove) => {
    setRecursos(recursos.filter((_, index) => index !== indexToRemove));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErro("");
    setSucesso("");

    try {
      const formData = new FormData();
      formData.append("nome", nome);
      formData.append("categoria", categoria);
      formData.append("anoOrigem", anoOrigem);
      formData.append("descricao", descricao);

      recursos.forEach((rec) => {
        formData.append("recursos", rec);
      });

      if (capa) {
        formData.append("capa", capa);
      }

      if (isEdit) {
        await api.put(`/marcas/${id}`, formData, {
          headers: { "Content-Type": "mmultipart/form-data" },
        });
        setSucesso("Marca atualizada com sucesso!");
      } else {
        await api.post("/marcas", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        setSucesso("Marca criada com sucesso!");
      }

      setTimeout(() => {
        navigate("/");
      }, 1500);
    } catch (err) {
      setErro(
        err.response?.data?.erros
          ? err.response.data.erros.map((e) => e.mensagem).join(",")
          : err.response?.data?.erro || "Erro ao salvar a marca.",
      );
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (carregandoDados) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full border-4 border-amber-500 border-t-transparent size-10"></div>
      </div>
    );
  }

  return (
    <div className="w-full p-6 bg-white/5 border border-white/10 rounded-2xl">
      <h2 className="text-xl font-bold leading-tight text-white mb-6 border-b border-white/10 pb-4">
        {isEdit ? "Editar Marca de Roupa" : "Cadastrar Nova Marca de Roupa"}
      </h2>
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
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
              Nome da Marca
            </label>
            <input
              type="text"
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex: Gucci"
              className="w-full rounded-xl border border-white/10 bg-gray-950 px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-blue-500 transition"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
              Categoria
            </label>
            <input
              type="text"
              required
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
              placeholder="Ex: Alta Costura, Sportswear"
              className="w-full rounded-xl border border-white/10 bg-gray-950 px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-blue-500 transition"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4">
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
              Ano de Origem
            </label>
            <input
              type="number"
              required
              value={anoOrigem}
              onChange={(e) => setAnoOrigem(e.target.value)}
              placeholder="Ex: 1921"
              className="w-full rounded-xl border border-white/10 bg-gray-950 px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-blue-500 transition"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
            Descrição (Máx 150 caracteres)
          </label>
          <textarea
            required
            maxLength={150}
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            placeholder="Breve história ou características principais..."
            rows={3}
            className="w-full rounded-xl border border-white/10 bg-gray-950 px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-blue-500 transition resize-none"
          />
        </div>
        {/* Recursos Destaques */}
        <div>
          <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
            Destaques / Valores da Marca
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={novoRecurso}
              onChange={(e) => setNovoRecurso(e.target.value)}
              placeholder="Ex: Sustentável, Luxo, Couro legítimo"
              className="flex-grow rounded-xl border border-white/10 bg-gray-950 px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-blue-500 transition"
            />
            <button
              onClick={handleAddRecurso}
              className="rounded-xl border border-white/10 bg-white/5 px-4 text-xs font-bold text-white hover:bg-white/10 transition"
            >
              Adicionar
            </button>
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            {recursos.map((rec, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-500/30 border border-blue-500/50 px-2.5 py-1 text-xs font-bold text-blue-300"
              >
                {rec}
                <button
                  type="button"
                  onClick={() => handleRemoveRecurso(i)}
                  className="hover:text-red-400 font-bold ml-1 text-xs"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
        {/* Upload de Capa */}
        <div>
          <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
            Logotipo / Foto de Capa (Principal)
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setCapa(e.target.files[0])}
            className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-white/5 file:text-white file:cursor-pointer hover:file:bg-white/10 file:transition"
          />
        </div>
        {/* Botões de Ação */}
        <div className="flex gap-4 pt-4 border-t border-white/10">
          <Link
            to="/"
            className="flex-1 text-center rounded-xl border border-white/10 bg-white/5 py-2.5 text-xs font-bold text-white hover:bg-white/10 transition"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 rounded-xl bg-blue-500 py-2.5 text-xs font-bold text-white shadow-lg hover:bg-blue-600 transition disabled:opacity-50"
          >
            {loading
              ? "Salvando..."
              : isEdit
                ? "Salvar Alterações"
                : "Cadastrar Marca"}
          </button>
        </div>
      </form>
    </div>
  );
};
export default FormMarca;
