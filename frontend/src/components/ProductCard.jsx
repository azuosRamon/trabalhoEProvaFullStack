import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProductCard = ({item, ehFavorito, onToggleFavorito, onDeletar}) =>{
    const {user, isAdmin } = useAuth();

    const itemId = item._id || item.id;
    const tipo = item.tipoItem || (item.preco !== undefined ? 'veiculo' : 'marca');
    const ehMarcaRoupa = tipo === 'marca';

    const ehDono = item.userId === user?.id;
    const podeGerenciar = ehDono || isAdmin;

     // Auxiliar para imagens do backend
    const getImageUrl = (path) => {
        if (!path) return 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=500&auto=format&fit=crop&q=60';
        let cleanPath = path;
        if (path.includes('uploads')) {
        cleanPath = path.substring(path.indexOf('uploads'));
        }
        return `http://localhost:3000/${cleanPath.replace(/\\/g, '/')}`;
    };
    return (
    <div className="flex flex-col rounded-xl border border-white/10 bg-white/5 overflow-hidden transition duration-300 hover:ring-2 hover:ring-amber-500/50">
      
      {/* Imagem de Capa */}
      <div className="relative aspect-video w-full bg-gray-900 border-b border-white/10">
        <img
          src={getImageUrl(item.capa)}
          alt={item.modelo || item.nome}
          className="h-full w-full object-cover"
        />
        
        {/* Badge de Categoria/Marca - USANDO bg-blue-500/30 (obrigatória da prova) */}
        <span className="absolute top-2 left-2 rounded-xl bg-blue-500/30 border border-blue-500/50 px-2.5 py-1 text-xs font-bold text-blue-300 backdrop-blur-sm">
          {ehMarcaRoupa ? 'Marca de Roupa' : item.marca}
        </span>
        {/* Botão de Favoritar (Coração) */}
        <button
          onClick={() => onToggleFavorito(item, tipo)}
          className="absolute top-2 right-2 rounded-full p-2 bg-gray-950/60 text-white backdrop-blur-sm hover:bg-gray-950 transition"
        >
          <svg
            className={`h-5 w-5 ${ehFavorito ? 'fill-amber-500 text-amber-500' : 'text-gray-300'}`}
            fill={ehFavorito ? 'currentColor' : 'none'}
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
        </button>
      </div>
      {/* Detalhes do Card */}
      <div className="flex flex-col flex-grow p-4">
        <span className="text-xs font-bold text-amber-500 uppercase mb-1">
          {item.categoria}
        </span>
        
        <h3 className="text-lg font-bold leading-tight text-white mb-2">
          {item.modelo || item.nome}
        </h3>
        {/* Exibição condicional baseada no tipo */}
        {!ehMarcaRoupa ? (
          <div className="mt-auto">
            <div className="text-xs text-gray-400 mb-2">
              Ano: {item.anoFabricado}/{item.anoModelo}
            </div>
            <div className="flex justify-between items-center">
              <span className="text-lg font-bold text-white">
                {item.preco?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) || 'R$ 0,00'}
              </span>
              
              {/* Botão Ver Anúncio - USANDO bg-blue-500 (obrigatória da prova) */}
              <Link
                to={`/veiculos/${itemId}`}
                className="rounded-xl bg-blue-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-600 transition"
              >
                Ver Anúncio
              </Link>
            </div>
          </div>
        ) : (
          // Se for Marca de Roupa: Oculta preço e exibe Ano de Origem e País de Origem
          <div className="mt-auto text-xs text-white/60 space-y-1 bg-white/5 p-2.5 rounded-xl border border-white/10">
            <p><span className="font-bold">Ano de Origem:</span> {item.anoOrigem}</p>
            <p><span className="font-bold">Data de Cadastro:</span> {new Date(item.createdAt).toLocaleDateString('pt-BR')}</p>
            {item.descricao && (
              <p className="text-xs italic text-gray-400 mt-1 line-clamp-2">{item.descricao}</p>
            )}
          </div>
        )}
        {/* Anunciante */}
        {item.usuario && (
          <div className="mt-4 border-t border-white/10 pt-2 flex justify-between text-xs text-white/60">
            <span>Anunciado por:</span>
            <span className="font-bold">{item.usuario.nome || 'Parceiro'}</span>
          </div>
        )}
        {/* Ações de Edição/Exclusão */}
        {podeGerenciar && (
          <div className="mt-4 border-t border-white/10 pt-3 flex gap-4">
            <Link
              to={ehMarcaRoupa ? `/marcas/editar/${itemId}` : `/veiculos/editar/${itemId}`}
              className="flex-1 text-center rounded-xl border border-white/10 bg-amber-500/10 py-2 text-xs font-bold text-amber-500 hover:bg-amber-500/20"
            >
              Editar
            </Link>
            <button
              onClick={() => onDeletar(itemId, tipo)}
              className="flex-1 rounded-xl bg-red-500/10 border border-red-500/20 py-2 text-xs font-bold text-red-400 hover:bg-red-500/20"
            >
              Excluir
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default ProductCard;