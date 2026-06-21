import React, { useState, useEffect} from "react";
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';

const FormVeiculo = () =>{
    const {id} = useParams();
    const navigate = useNavigate();
    const isEdit = !!id;

    const [modelo, setModelo] = useState("");
    const [categoria, setCategoria] = useState("Carro");
    const [marca, setMarca] = useState("");
    const [anoFabricado, setAnoFabricado] = useState("");
    const [anoModelo, setAnoModelo] = useState("");
    const [preco, setPreco] = useState("");
    const [recursos, setRecursos] = useState([]);
    const [novoRecurso, setNovoRecurso] = useState("");
    
    const [capa, setCapa] = useState(null);
    const [galeria, setGaleria] = useState([]);
    
    const [loading, setLoading] = useState(false);
    const [carregandoDados, setCarregandoDados] = useState(isEdit);
    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");

    useEffect(() => {
        if (isEdit) {
            const obterDados = async()=> {
                try {
                    const response = await api.get(`/veiculos/${id}`);
                    const v =response.data;
                    setModelo(v.modelo || "");
                    setCategoria(v.categoria || "Carro");
                    setMarca(v.marca || "");
                    setAnoFabricado(v.anoFabricado || "");
                    setAnoModelo(v.anoModelo || "");
                    setPreco(v.preco || "");
                    setRecursos(v.recursos || "");
                } catch(err){
                    setErro("Erro ao carregar dados do veículo.");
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
        if(novoRecurso.trim() && !recursos.includes(novoRecurso.trim())){
            setRecursos([...recursos, novoRecurso.trim()]);
            setNovoResurso("");
        }
    };

    const handleRemoveRecurso = (indexToRemove) => {
        setRecursos(recursos.filter((_, index) => index !== indexToRemove));
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErro("");
        setSucesso("");
        
        try {
            const formData = new FormData();
            formData.append("modelo",modelo);
            formData.append("categoria",categoria);
            formData.append("marca",marca);
            formData.append("anoFabricado",anoFabricado);
            formData.append("anoModelo",anoModelo);
            formData.append("preco",preco);

            recursos.forEach((rec)=> {
                formData.append("recursos", rec);
            });

            if(capa) {
                formData.append("capa", capa);
            }
            if (galeria && galeria.length > 0) {
                for ( let i = 0; i < galeria.length; i++){
                    formData.append("galeria", galeria[i]);
                }
            }
            if (isEdit){
                await api.put(`/veiculos/${id}`, formData, {
                    headers: {"Content-Type": "multipart/form-data"},
                });
                setSucesso("Veículo atualizado com sucesso!");
            } else {
                await api.post("/veiculos", formData, {
                    headers: {"Content-Type": "multipart/form-data"},
                });
                setSucesso("Veículo criado com sucesso!");
            }

            setTimeout(()=>{
                navigate("/");
            },1500);
        } catch(err){
            setErro(
                err.response?.data?.erros
                    ? err.response.data.erros.map((e)=>e.mensagem).join(", "): err.response?.data?.erro || "Erro ao salvar o veículo."
            );
            console.error(err);
        } finally {
            setLoading(false);
        }
    }

    if(carregandoDados){
        return (
            <div className="flex justify-center py-20">
                <div className="animate-spin rounded-full border-4 border-amber-500 border-t-transparent size-10"></div>
            </div>
        );
    }
    return (
    <div className="w-full p-6 bg-white/5 border border-white/10 rounded-2xl">
      <h2 className="text-xl font-bold leading-tight text-white mb-6 border-b border-white/10 pb-4">
        {isEdit ? "Editar Veículo" : "Cadastrar Novo Veículo"}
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
              Modelo
            </label>
            <input
              type="text"
              required
              value={modelo}
              onChange={(e) => setModelo(e.target.value)}
              placeholder="Ex: Civic Type R"
              className="w-full rounded-xl border border-white/10 bg-gray-950 px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-blue-500 transition"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
              Categoria
            </label>
            <select
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-gray-950 px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-blue-500 transition [&>option]:bg-gray-950"
            >
              <option value="Carro">Carro</option>
              <option value="Moto">Moto</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
              Marca
            </label>
            <input
              type="text"
              required
              value={marca}
              onChange={(e) => setMarca(e.target.value)}
              placeholder="Ex: Honda"
              className="w-full rounded-xl border border-white/10 bg-gray-950 px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-blue-500 transition"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
              Preço (R$)
            </label>
            <input
              type="number"
              required
              value={preco}
              onChange={(e) => setPreco(e.target.value)}
              placeholder="Ex: 430000"
              className="w-full rounded-xl border border-white/10 bg-gray-950 px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-blue-500 transition"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
              Ano de Fabricação
            </label>
            <input
              type="number"
              required
              value={anoFabricado}
              onChange={(e) => setAnoFabricado(e.target.value)}
              placeholder="Ex: 2023"
              className="w-full rounded-xl border border-white/10 bg-gray-950 px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-blue-500 transition"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
              Ano do Modelo
            </label>
            <input
              type="number"
              required
              value={anoModelo}
              onChange={(e) => setAnoModelo(e.target.value)}
              placeholder="Ex: 2024"
              className="w-full rounded-xl border border-white/10 bg-gray-950 px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-blue-500 transition"
            />
          </div>
        </div>
        {/* Recursos Destaques */}
        <div>
          <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
            Recursos / Destaques do Veículo
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={novoRecurso}
              onChange={(e) => setNovoRecurso(e.target.value)}
              placeholder="Ex: Teto solar, Turbo, Bancos em concha"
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
            Foto de Capa (Principal)
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setCapa(e.target.files[0])}
            className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-white/5 file:text-white file:cursor-pointer hover:file:bg-white/10 file:transition"
          />
        </div>
        {/* Upload de Galeria */}
        <div>
          <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
            Galeria de Fotos (Opcional, Máx 5)
          </label>
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={(e) => setGaleria(e.target.files)}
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
            {loading ? "Salvando..." : isEdit ? "Salvar Alterações" : "Cadastrar Veículo"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default FormVeiculo;