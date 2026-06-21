const Item = require('../models/marca.model')

function formatarPrimeiraLetra(nome){
    const textoFormatado = nome.charAt(0).toUpperCase() + nome.slice(1);
    return textoFormatado;
}

const processarNovaMarca = async (dados, usuario, capa = []) =>{


    if(!usuario){
        throw new Error("Obrigatório a realizar o login!")
    }

    // regra 2: Formatação - garantir que a primeira letra seja maiuscula
    const nomeFormatado = formatarPrimeiraLetra(dados.nome);
    const categoriaFormatado = formatarPrimeiraLetra(dados.categoria);
    let capaFormatada = capa;
    if(capa){
        capaFormatada = capa.replace(/\\/g, '/'); // ajusta o caminho das capas
    }

    const salvarNoBanco = await Item.create({
        nome: nomeFormatado,
        categoria: categoriaFormatado,
        anoOrigem: dados.anoOrigem || 1800,
        descricao: dados.descricao,
        capa: capaFormatada,
        userId: usuario.id,
        recursos: dados.recursos || []   
    })
    // retorna o objeto pronto para salvo no banco futuramente
    return salvarNoBanco
};

module.exports = processarNovaMarca;