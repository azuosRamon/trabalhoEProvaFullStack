const Item = require('../models/veiculos.model')

function formatarPrimeiraLetra(nome){
    const textoFormatado = nome.charAt(0).toUpperCase() + nome.slice(1);
    return textoFormatado;
}

const processarNovoVeiculo = async (dados, usuario, capa, galeria = []) =>{


    if(!usuario){
        throw new Error("Obrigatório a realizar o login!")
    }

    // regra 2: Formatação - garantir que a primeira letra seja maiuscula

    const modeloFormatado = formatarPrimeiraLetra(dados.modelo);
    const categoriaFormatado = formatarPrimeiraLetra(dados.categoria);
    const marcaFormatado = formatarPrimeiraLetra(dados.marca);
    let anoModelo = dados.anoFabricado;
    if(dados.anoModelo){
        anoModelo = dados.anoModelo;
    }
    let capaFormatada = capa;
    if(capa){
        capaFormatada = capa.replace(/\\/g, '/'); // ajusta o caminho das capas
    }
    const galeriaFormatada = galeria.map(fotoPath => fotoPath.replace(/\\/g, '/'));

    const salvarNoBanco = await Item.create({
        modelo: modeloFormatado,
        categoria: categoriaFormatado,
        marca: marcaFormatado,
        anoFabricado: dados.anoFabricado || 1800,
        anoModelo: anoModelo,
        preco: Number(dados.preco) || 0.00,
        capa: capaFormatada,
        galeria: galeriaFormatada,
        userId: usuario.id,
        recursos: dados.recursos || []   
    })
    // retorna o objeto pronto para salvo no banco futuramente
    return salvarNoBanco
};

module.exports = processarNovoVeiculo