import React, { useState, useEffect, useCallback, useRef } from "react";
import { Link, useFetcher } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import ProductCard from "../components/ProductCard";
import { use } from "react";

const Dashboard = () => {
  const { user, isAdmin } = useAuth();
  const [itens, setItens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [abaAtiva, setAbaAtiva] = useState("veiculos");

  const [mostrarFiltros, setMostrarFiltros] = useState(false);

  const [favoritos, setFavoritos] = useState([]);

  const [busca, setBusca] = useState("");
  const [filtroCategoria, setFiltroCategoria] = useState("");
  const [filtroMarcaOrigem, setFiltroMarcaOrigem] = useState("");
  const [precoMin, setPrecoMin] = useState("");
  const [precoMax, setPrecoMax] = useState("");

  const [pagina, setPagina] = useState(1);
  const [temMais, setTemMais] = useState(true);
  const [carregandoMais, setCarregandoMais] = useState(false);
  
  const [mensagemSucesso, setMensagemSucesso] = useState("");
  const [mensagemErro, setMensagemErro] = useState("");
  
  const buscandoRef = useRef(false);
  //carrega os favoritos do localstorage
  const getFavKey = () => user?.id ? `omnimarket_favoritos_${user.id}` : 'omnimarket_favoritos_guest'
  useEffect(() => {
    const favsSalvos = localStorage.getItem(getFavKey());
    if (favsSalvos) {
      setFavoritos(JSON.parse(favsSalvos));
    }
  }, []);

  //funcao auxiliar para tratar as barras invertidas do windows

  const getImageUrl = (path) => {
    if (!path)
      return "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=500&auto=format&fit=crop&q=60";
    let cleanPath = path;
    if (path.includes("uploads")) {
      cleanPath = path.substring(path.indexOf("uploads"));
    }
    return `http://localhost:3000/${cleanPath.replace(/\\/g, "/")}`;
  };

  const carregarDados = async (
    valoresSobrescritos = {},
    resetPage = false,
    pageOverride = null,
  ) => {
    const targetPage =
      pageOverride !== null ? pageOverride : resetPage ? 1 : pagina;

    if (buscandoRef.current && !resetPage && pageOverride !== null) {
      return;
    }

    buscandoRef.current = true;

    if (targetPage === 1) {
      setLoading(true);
    } else {
      setCarregandoMais(true);
    }

    setMensagemErro("");
    try {
      // Se um valor for passado em valoresSobrescritos, usamos ele. Caso contrário, usamos o estado.
      const valorBusca = valoresSobrescritos.hasOwnProperty("busca")
        ? valoresSobrescritos.busca
        : busca;
      const valorCategoria = valoresSobrescritos.hasOwnProperty(
        "filtroCategoria",
      )
        ? valoresSobrescritos.filtroCategoria
        : filtroCategoria;
      const valorMarcaOrigem = valoresSobrescritos.hasOwnProperty(
        "filtroMarcaOrigem",
      )
        ? valoresSobrescritos.filtroMarcaOrigem
        : filtroMarcaOrigem;
      const valorPrecoMin = valoresSobrescritos.hasOwnProperty("precoMin")
        ? valoresSobrescritos.precoMin
        : precoMin;
      const valorPrecoMax = valoresSobrescritos.hasOwnProperty("precoMax")
        ? valoresSobrescritos.precoMax
        : precoMax;

      let response;
      if (abaAtiva === "veiculos") {
        const params = {page: targetPage, limit: 6};
        if (valorBusca) params.modelo = valorBusca;
        if (valorCategoria) params.categoria = valorCategoria;
        if (valorMarcaOrigem) params.marca = valorMarcaOrigem;
        if (valorPrecoMin) params.precoMin = valorPrecoMin;
        if (valorPrecoMax) params.precoMax = valorPrecoMax;
        response = await api.get("/veiculos", { params });
        //setItens(response.data.itens || response.data || []);
      } else if (abaAtiva === "marcas") {
        const params = {page: targetPage, limit: 6};
        if (valorBusca) params.nome = valorBusca;
        if (valorCategoria) params.categoria = valorCategoria;

        response = await api.get("/marcas", { params });
        //setItens(response.data.itens || response.data || []);
      } else if (abaAtiva === "favoritos") {
        const favsSalvos =
          JSON.parse(localStorage.getItem(getFavKey())) || [];
        setItens(favsSalvos);
        setTemMais(false);
        setLoading(false);
        buscandoRef.current = false;
        return;
      } else if (abaAtiva === "meus") {
        const [resVeiculos, resMarcas] = await Promise.all([
          api.get("/veiculos/meus").catch(() => ({ data: [] })),
          api.get("/marcas/meus").catch(() => ({ data: [] })),
        ]);

        const meusVeiculos = (
          resVeiculos.data.itens ||
          resVeiculos.data ||
          []
        ).map((v) => ({ ...v, tipoItem: "veiculo" }));
        const minhasMarcas = (resMarcas.data.itens || resMarcas.data || []).map(
          (m) => ({ ...m, tipoItem: "marca" }),
        );

        setItens([...meusVeiculos, ...minhasMarcas]);
        setTemMais(false);
        setLoading(false);
        buscandoRef.current = false;
        return;
      }
      const novosItens = response.data.itens || response.data || [];
      const paginacao = response.data.paginacao;

      if (targetPage === 1) {
        setItens(novosItens);
      } else {
        setItens((prev) => {
          const idsExistentes = new Set(prev.map(item => item._id || item.id));
          const novosItensFiltrados = novosItens.filter(item => !idsExistentes.has(item._id || item.id));
          return [...prev, ...novosItensFiltrados]
        });
      }

      if (paginacao) {
        setTemMais(paginacao.paginaAtual < paginacao.totalPaginas);
      } else {
        setTemMais(novosItens.length === 6);
      }
    } catch (error) {
      setMensagemErro("Erro ao carregar os dados.");
      console.error(error);
    } finally {
      setLoading(false);
      setCarregandoMais(false);
      buscandoRef.current = false;
    }
  };

  useEffect(() => {
    setPagina(1);
    setTemMais(true);
    carregarDados({}, true);
  }, [abaAtiva, filtroCategoria, filtroMarcaOrigem]);

  const handleBuscaSubmit = async (e) => {
    e.preventDefault();
    setPagina(1);
    setTemMais(true);
    carregarDados({}, true);
  };

  const mudarAba = (novaAba) => {
    setAbaAtiva(novaAba);
    setBusca("");
    setFiltroCategoria("");
    setFiltroMarcaOrigem("");
    setPrecoMin("");
    setPrecoMax("");
    setPagina(1);
    setTemMais(true);
  };

  const limparFiltros = () => {
    setBusca("");
    setFiltroCategoria("");
    setFiltroMarcaOrigem("");
    setPrecoMin("");
    setPrecoMax("");
    setPagina(1);
    setTemMais(true);
    carregarDados(
      {
        busca: "",
        filtroCategoria: "",
        filtroMarcaOrigem: "",
        precoMax: "",
        precoMin: "",
      },
      true,
    );
  };

  useEffect(() => {
    if (
      !temMais ||
      loading ||
      carregandoMais ||
      !(abaAtiva === "veiculos" || abaAtiva === "marcas")
    )
      return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setPagina((prev) => {
            const nextPage = prev + 1;
            carregarDados({}, false, nextPage);
            return nextPage;
          });
        }
      },
      { threshold: 0.1 },
    );

    const target = document.getElementById("infinite-scroll-trigger");
    if (target) observer.observe(target);

    return () => {
      if (target) observer.unobserve(target);
    };
  }, [
    temMais,
    loading,
    carregandoMais,
    abaAtiva,
    pagina,
    busca,
    filtroCategoria,
    filtroMarcaOrigem,
    precoMax,
    precoMin,
  ]);

  const temFiltroAtivo =
    busca || filtroCategoria || filtroMarcaOrigem || precoMin || precoMax;

  //gerenciamento de favoritos

  const toggleFavorito = (item, tipo) => {
    const itemId = item._id || item.id;
    const jaEhFavorito = favoritos.some(
      (fav) => (fav._id || fav.id) === itemId,
    );
    let novosFavoritos;

    if (jaEhFavorito) {
      novosFavoritos = favoritos.filter(
        (fav) => (fav._id || fav.id) !== itemId,
      );
    } else {
      novosFavoritos = [...favoritos, { ...item, tipoItem: tipo }];
    }

    setFavoritos(novosFavoritos);
    localStorage.setItem(
      getFavKey(),
      JSON.stringify(novosFavoritos),
    );

    if (abaAtiva === "favoritos") {
      setItens(novosFavoritos);
    }
  };

  //funcao para deletar do banco

  const handleDeletar = async (id, tipo) => {
    if (!window.confirm("Tem certeza que deseja excluir este item?")) return;
    setMensagemSucesso("");
    setMensagemErro("");
    try {
      const rota = tipo === "marca" ? `/marcas/${id}` : `/veiculos/${id}`;
      await api.delete(rota);
      setMensagemSucesso("Item excluido com sucesso");
      carregarDados();
    } catch (error) {
      setMensagemErro(error.response?.data?.erro || "Erro ao excluir o item.");
    }
  };

  // LOGICA DE FILTROS DINAMICOS

  const categoriasDinamic = {};
  const marcasOrigensDinamic = {};

  itens.forEach((item) => {
    //para veiculos: categoria e marca
    //para marcas: categoria e anoOrigem/recursos
    const cat = item.categoria;
    const marcaOuOrigem = item.marca || item.anoOrigem;

    if (cat) {
      categoriasDinamic[cat] = (categoriasDinamic[cat] || 0) + 1;
    }
    if (marcaOuOrigem) {
      marcasOrigensDinamic[marcaOuOrigem] =
        (marcasOrigensDinamic[marcaOuOrigem] || 0) + 1;
    }
  });
  return (
    <div className="w-full">
      {/* Alerta de Sucesso */}
      {mensagemSucesso && (
        <div className="mb-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-4 text-sm text-emerald-400 flex justify-between items-center">
          <span>{mensagemSucesso}</span>
          <button
            onClick={() => setMensagemSucesso("")}
            className="font-bold text-white"
          >
            X
          </button>
        </div>
      )}
      {/* Cabeçalho */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 border-b border-white/10 pb-6 mb-6">
        <div className="block">
          <h1 className="text-lg font-bold leading-tight bg-gradient-to-r from-amber-400 to-yellow-500 bg-clip-text text-transparent">
            CATÁLOGO
          </h1>
          <p className="text-sm text-gray-400">
            Veículos e marcas de roupas.
          </p>
        </div>
                {user && (
          <div className="flex gap-4">
            <Link
              to="/veiculos/novo"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-600 px-4 py-2 text-sm font-bold text-white shadow-lg hover:bg-amber-500 transition"
            >
              + Veículo
            </Link>
            <Link
              to="/marcas/novo"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-bold text-white hover:bg-white/10 transition"
            >
              + Marca de Roupa
            </Link>
          </div>
        )}
        </div>
      {/* SELETOR DE ABAS */}
      <div className="flex flex-wrap border-b border-white/10 gap-4 md:gap-6 mb-6 justify-between items-center">
        <div className="flex gap-4 md:gap-6">
          <button
            onClick={() => mudarAba("veiculos")}
            className={`pb-3 text-sm font-bold border-b-2 transition ${
              abaAtiva === "veiculos"
                ? "border-amber-500 text-amber-500"
                : "border-transparent text-gray-400 hover:text-white"
            }`}
          >
            Veículos
          </button>
          <button
            onClick={() => mudarAba("marcas")}
            className={`pb-3 text-sm font-bold border-b-2 transition ${
              abaAtiva === "marcas"
                ? "border-amber-500 text-amber-500"
                : "border-transparent text-gray-400 hover:text-white"
            }`}
          >
            Marcas de Roupas
          </button>
          <button
            onClick={() => mudarAba("favoritos")}
            className={`pb-3 text-sm font-bold border-b-2 transition ${
              abaAtiva === "favoritos"
                ? "border-amber-500 text-amber-500"
                : "border-transparent text-gray-400 hover:text-white"
            }`}
          >
            Favoritos ({favoritos.length})
          </button>
                    {user && (
            <button
              onClick={() => mudarAba("meus")}
              className={`pb-3 text-sm font-bold border-b-2 transition ${
                abaAtiva === "meus"
                  ? "border-amber-500 text-amber-500"
                  : "border-transparent text-gray-400 hover:text-white"
              }`}
            >
              Meus Anúncios
            </button>
          )}
        </div>

        {/* Botões do Filtro / Limpar Filtros */}
        <div className="flex gap-2 mb-3">
          {temFiltroAtivo && (
            <button
              onClick={limparFiltros}
              className="inline-flex items-center gap-2 rounded-xl bg-red-500/20 border border-red-500/30 px-4 py-2 text-xs font-bold text-red-400 hover:bg-red-500/30 transition animate-fade-in"
            >
              Limpar Filtros ×
            </button>
          )}
          {(abaAtiva === "veiculos" || abaAtiva === "marcas") && (
            <button
              onClick={() => setMostrarFiltros(!mostrarFiltros)}
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-bold text-white hover:bg-white/10 transition"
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
                  d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 8.293A1 1 0 013 7.586V4z"
                />
              </svg>
              {mostrarFiltros ? "Ocultar Filtros ▴" : "Filtrar Resultados ▾"}
            </button>
          )}
        </div>
      </div>
      {/* COLLAPSE DE FILTROS DINÂMICOS (w-full, inicialmente fechado) */}
      {(abaAtiva === "veiculos" || abaAtiva === "marcas") && mostrarFiltros && (
        <div className="mb-6 p-4 rounded-xl border border-white/10 bg-white/5 w-full animate-fade-in">
          <form
            onSubmit={handleBuscaSubmit}
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 items-end"
          >
            {/* Campo de Busca */}
            <div className="sm:col-span-2 md:col-span-2">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
                Buscar por Nome
              </label>
              <input
                type="text"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder={
                  abaAtiva === "veiculos"
                    ? "Pesquisar por modelo..."
                    : "Pesquisar por nome da marca..."
                }
                className="w-full rounded-xl border border-white/10 bg-gray-950 px-3 py-2 text-sm text-white placeholder-gray-500 outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
            {/* Categoria */}
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
                Tipo / Categoria
              </label>
              <select
                value={filtroCategoria}
                onChange={(e) => setFiltroCategoria(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-gray-950 px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-amber-500 [&>option]:bg-gray-950"
              >
                <option value="">Todos</option>
                {Object.entries(categoriasDinamic).map(([cat, qtd]) => (
                  <option key={cat} value={cat}>
                    {cat} ({qtd})
                  </option>
                ))}
              </select>
            </div>
            {/* Fabricante (Só Veículos) */}
            {abaAtiva === "veiculos" && (
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
                  Fabricante
                </label>
                <select
                  value={filtroMarcaOrigem}
                  onChange={(e) => setFiltroMarcaOrigem(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-gray-950 px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-amber-500 [&>option]:bg-gray-950"
                >
                  <option value="">Todos os fabricantes</option>
                  {Object.entries(marcasOrigensDinamic).map(([marca, qtd]) => (
                    <option key={marca} value={marca}>
                      {marca} ({qtd})
                    </option>
                  ))}
                </select>
              </div>
            )}
            {/* Preço Mínimo (Só Veículos) */}
            {abaAtiva === "veiculos" && (
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
                  Preço Mínimo
                </label>
                <input
                  type="number"
                  value={precoMin}
                  onChange={(e) => setPrecoMin(e.target.value)}
                  placeholder="Min R$"
                  className="w-full rounded-xl border border-white/10 bg-gray-950 px-3 py-2 text-sm text-white placeholder-gray-500 outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            )}
            {/* Preço Máximo (Só Veículos) */}
            {abaAtiva === "veiculos" && (
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
                  Preço Máximo
                </label>
                <input
                  type="number"
                  value={precoMax}
                  onChange={(e) => setPrecoMax(e.target.value)}
                  placeholder="Max R$"
                  className="w-full rounded-xl border border-white/10 bg-gray-950 px-3 py-2 text-sm text-white placeholder-gray-500 outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            )}
            {/* Botão Aplicar Filtros */}
            {/* Botões do Filtro */}
            <div
              className={`${abaAtiva === "veiculos" ? "md:col-span-2" : ""} flex gap-4 w-full`}
            >
              <button
                type="button"
                onClick={() => {
                  setBusca("");
                  setFiltroCategoria("");
                  setFiltroMarcaOrigem("");
                  setPrecoMin("");
                  setPrecoMax("");
                  // Recarrega a lista sem filtros imediatamente
                  setTimeout(() => carregarDados(), 50);
                }}
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-bold text-white hover:bg-white/10 transition"
              >
                Limpar
              </button>
              <button
                type="submit"
                className="flex-grow rounded-xl bg-amber-600 py-2.5 text-sm font-bold text-white hover:bg-amber-500 transition shadow-md shadow-amber-600/10"
              >
                Aplicar Filtros
              </button>
            </div>
          </form>
        </div>
      )}
      {/* GRID DE CARDS */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full border-4 border-amber-500 border-t-transparent size-10"></div>
        </div>
      ) : itens.length === 0 ? (
        <div className="text-center py-20 border border-white/10 rounded-xl bg-white/5">
          <p className="text-sm text-gray-400">
            Nenhum anúncio encontrado nesta aba.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
            {itens.map((item) => {
              const itemId = item._id || item.id;
              const tipo =
                item.tipoItem || (abaAtiva === "marcas" ? "marca" : "veiculo");
              const ehFavorito = favoritos.some(
                (fav) => (fav._id || fav.id) === itemId,
              );
              return (
                <ProductCard
                  key={itemId}
                  item={item}
                  ehFavorito={ehFavorito}
                  onToggleFavorito={toggleFavorito}
                  onDeletar={handleDeletar}
                />
              );
            })}
          </div>
          {/* Sinalizador do Scroll Infinito (Observer) */}
          {temMais && (abaAtiva === "veiculos" || abaAtiva === "marcas") && (
            <div
              id="infinite-scroll-trigger"
              className="flex justify-center py-6 mt-4"
            >
              <div className="animate-spin rounded-full border-4 border-amber-500 border-t-transparent size-10"></div>
            </div>
          )}

          {carregandoMais && !temMais && (
            <div className="text-center py-4 text-xs text-gray-500">
              Carregando mais itens...
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Dashboard;
