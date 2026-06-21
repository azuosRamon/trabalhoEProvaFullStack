import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import ProductCard from "../components/ProductCard";
import { useAuth } from "../context/AuthContext";

const DetalheVeiculo = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const getFavKey = () =>
    user?.id ? `omnimarket_favoritos_${user.id}` : "omnimarket_favoritos_guest";

  const [veiculo, setVeiculo] = useState(null);

  const [veiculosRelacionados, setVeiculosRelacionados] = useState([]);
  const [favoritos, setFavoritos] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [slideAtivo, setSlideAtivo] = useState(0);

  // Auxiliar de imagens
  const getImageUrl = (path) => {
    if (!path)
      return "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&auto=format&fit=crop&q=80";
    let cleanPath = path;
    if (path.includes("uploads")) {
      cleanPath = path.substring(path.indexOf("uploads"));
    }
    return `http://localhost:3000/${cleanPath.replace(/\\/g, "/")}`;
  };

  useEffect(() => {
    const favsSalvos = localStorage.getItem(getFavKey());
    if (favsSalvos) {
      setFavoritos(JSON.parse(favsSalvos));
    } else {
      setFavoritos([]);
    }
  }, [user]);

  useEffect(() => {
    const carregarDadosAnuncio = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await api.get(`/veiculos/${id}`);
        setVeiculo(response.data);
        setSlideAtivo(0);

        const resRelacionados = await api.get("/veiculos");
        const listaRelacionados =
          resRelacionados.data.itens || resRelacionados.data || [];

        const filtrados = listaRelacionados
          .filter((v) => (v._id || v.id) !== id)
          .slice(0, 3);
        setVeiculosRelacionados(filtrados);
      } catch (err) {
        setError(
          "Erro ao carregar os detalhes do veículo. Talvez ele tenha sido excluído.",
        );
        console.log(err);
      } finally {
        setLoading(false);
      }
    };
    carregarDadosAnuncio();
  }, [id]);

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
    localStorage.setItem(getFavKey(), JSON.stringify(novosFavoritos));
  };

  const ehDono = veiculo?.userId === user?.id;
  const podeGerenciar = ehDono || isAdmin;

  const handleDeletar = async () => {
    if (!window.confirm("Tem certeza que deseja excluir este veículo?")) return;
    try {
      await api.delete(`/veiculos/${id}`);
      navigate("/"); // Redireciona de volta para o catálogo após excluir
    } catch (err) {
      alert(err.response?.data?.erro || "Erro ao excluir o veículo.");
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full border-4 border-amber-500 border-t-transparent size-10"></div>
      </div>
    );
  }
  if (error || !veiculo) {
    return (
      <div className="text-center py-10">
        <p className="text-red-400 font-bold mb-4">
          {error || "Veículo não encontrado."}
        </p>
        <Link
          to="/"
          className="rounded-xl bg-blue-500 px-4 py-2 text-sm font-bold text-white hover:bg-blue-600 transition"
        >
          Voltar para o Catálogo
        </Link>
      </div>
    );
  }

  const listaImagens = [veiculo.capa, ...(veiculo.galeria || [])].filter(
    Boolean,
  );

  const irParaProximo = () => {
    setSlideAtivo((prev) => (prev === listaImagens.length - 1 ? 0 : prev + 1));
  };

  const irParaAnterior = () => {
    setSlideAtivo((prev) => (prev === 0 ? listaImagens.length - 1 : prev - 1));
  };

  return (
    <div className="mx-auto max-w-4xl p-4">
      {/* Botão Voltar */}
      <div className="mb-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white transition"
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
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
          Voltar ao catálogo
        </Link>
      </div>
      {/* Grid Principal do Anúncio */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Carrossel de Fotos */}
        <div className="flex flex-col gap-4">
          <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-white/10 bg-gray-950">
            {listaImagens.length > 0 ? (
              <img
                src={getImageUrl(listaImagens[slideAtivo])}
                alt={`Imagem ${slideAtivo + 1}`}
                className="h-full w-full object-cover transition-all duration-300"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-gray-500 text-sm">
                Sem imagens cadastradas
              </div>
            )}
            {listaImagens.length > 1 && (
              <>
                <button
                  onClick={irParaAnterior}
                  className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-gray-950/60 text-white hover:bg-gray-950 transition flex items-center justify-center size-10"
                >
                  ❮
                </button>
                <button
                  onClick={irParaProximo}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-gray-950/60 text-white hover:bg-gray-950 transition flex items-center justify-center size-10"
                >
                  ❯
                </button>
              </>
            )}
            {listaImagens.length > 1 && (
              <div className="absolute bottom-2 right-2 rounded-lg bg-gray-950/70 px-2.5 py-1 text-xs text-white">
                {slideAtivo + 1} / {listaImagens.length}
              </div>
            )}
          </div>
          {/* Miniaturas (Com classe para esconder a barra de rolagem de forma limpa) */}
          {listaImagens.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
              {listaImagens.map((img, index) => (
                <button
                  key={index}
                  onClick={() => setSlideAtivo(index)}
                  className={`relative aspect-video w-20 shrink-0 overflow-hidden rounded-lg border transition ${
                    slideAtivo === index
                      ? "border-amber-500 ring-2 ring-amber-500/50"
                      : "border-white/10 opacity-60 hover:opacity-100"
                  }`}
                >
                  <img
                    src={getImageUrl(img)}
                    alt={`Miniatura ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
          <div>
            <h1>Descrição:</h1>
            <p className="inline-flex items-center text-justify gap-2 text-sm text-gray-200 py-2">
              Lorem ipsum dolor sit amet consectetur adipisicing elit. Quaerat
              est mollitia corporis, minus sit officia. Quaerat officiis porro
              ipsam nemo nesciunt officia ad ratione, veritatis error dicta,
              aperiam, ducimus odio.
            </p>
          </div>
        </div>
        {/* Informações Técnicas */}
        <div className="flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="rounded-xl bg-blue-500/30 px-3 py-1 text-xs font-bold text-blue-400">
                {veiculo.categoria}
              </span>
              <span className="text-xs text-gray-400">
                Modelo: {veiculo.anoModelo} | Fab: {veiculo.anoFabricado}
              </span>
            </div>
            <div className="flex justify-between items-start mb-1 gap-4">
              <h1 className="text-2xl font-bold leading-tight text-white">
                {veiculo.modelo}
              </h1>
              <button
                onClick={() => toggleFavorito(veiculo, "veiculo")}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-bold text-white hover:bg-white/10 transition shrink-0"
              >
                <svg
                  className={`h-4.5 w-4.5 ${favoritos.some((fav) => (fav._id || fav.id) === (veiculo._id || veiculo.id)) ? "fill-amber-500 text-amber-500" : "text-gray-300"}`}
                  fill={
                    favoritos.some(
                      (fav) =>
                        (fav._id || fav.id) === (veiculo._id || veiculo.id),
                    )
                      ? "currentColor"
                      : "none"
                  }
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                  />
                </svg>
                {favoritos.some(
                  (fav) => (fav._id || fav.id) === (veiculo._id || veiculo.id),
                )
                  ? "Remover Favorito"
                  : "Favoritar"}
              </button>
            </div>
            <p className="text-md text-amber-500 font-semibold mb-4">
              {veiculo.marca}
            </p>
            <div className="text-3xl font-extrabold text-white mb-6 border-y border-white/10 py-3">
              {veiculo.preco?.toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL",
              }) || "R$ 0,00"}
            </div>
            {Array.isArray(veiculo.recursos) && veiculo.recursos.length > 0 && (
              <div className="mb-6">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                  Destaques
                </h3>
                <div className="flex flex-wrap gap-2">
                  {veiculo.recursos.map((rec, i) => (
                    <span
                      key={i}
                      className="rounded-lg bg-white/5 border border-white/10 px-3 py-1.5 text-xs text-gray-300"
                    >
                      {rec}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
          {veiculo.usuario && (
            <div className="mt-6 border-t border-white/10 pt-4 bg-white/5 p-4 rounded-xl">
              <h4 className="text-xs font-bold uppercase text-gray-400 mb-2">
                Contato do Proprietário
              </h4>
              <p className="text-sm font-bold text-white">
                {veiculo.usuario.nome
                  ? veiculo.usuario.nome.toUpperCase()
                  : "PROPRIETÁRIO DESCONHECIDO"}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">
                {veiculo.usuario.email
                  ? veiculo.usuario.email.toLowerCase()
                  : veiculo.usuario.mensagem || ""}
              </p>
            </div>
          )}

          {/* Ações de Edição/Exclusão para Dono ou Administrador */}
          {podeGerenciar && (
            <div className="mt-6 border-t border-white/10 pt-4 flex gap-4">
              <Link
                to={`/veiculos/editar/${id}`}
                className="flex-1 text-center rounded-xl border border-white/10 bg-amber-500/10 py-2.5 text-xs font-bold text-amber-500 hover:bg-amber-500/20 transition"
              >
                Editar Veículo
              </Link>
              <button
                onClick={handleDeletar}
                className="flex-1 rounded-xl bg-red-500/10 border border-red-500/20 py-2.5 text-xs font-bold text-red-400 hover:bg-red-500/20 transition"
              >
                Excluir Veículo
              </button>
            </div>
          )}
        </div>
      </div>
      {/* SEÇÃO VEJA TAMBÉM (Cards de anúncios relacionados) */}
      {veiculosRelacionados.length > 0 && (
        <div className="mt-12 border-t border-white/10 pt-8">
          <h2 className="text-lg font-bold leading-tight text-white mb-6">
            Veja Também
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
            {veiculosRelacionados.map((rel) => {
              const relId = rel._id || rel.id;
              const ehFavorito = favoritos.some(
                (fav) => (fav._id || fav.id) === relId,
              );

              return (
                <ProductCard
                  key={relId}
                  item={rel}
                  ehFavorito={ehFavorito}
                  onToggleFavorito={toggleFavorito}
                  onDeletar={() => {}} // Desabilita exclusão na sugestão rápida
                />
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default DetalheVeiculo;
