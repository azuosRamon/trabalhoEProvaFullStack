const Jogo = require('../models/jogo.model')


const processarNovoJogo = async (dados, usuario, capa, galeria = []) =>{

    // regra de negocio 1:  validacao basica
    if (!dados.nome){
        throw new Error("O nome do jogo é obrigatório");
    }

    if(!usuario){
        throw new Error("Obrigatório a realizar o login!")
    }

    // regra 2: Formatação - garantir que a primeira letra seja maiuscula

    const nomeFormatado = dados.nome.charAt(0).toUpperCase() + dados.nome.slice(1);
    let plataformaFormatado = "Não informado";
    if(dados.plataforma){
        plataformaFormatado = dados.plataforma.charAt(0).toUpperCase() + dados.plataforma.slice(1);
    }
    let capaFormatada = capa;
    if(capa){
        capaFormatada = capa.replace(/\\/g, '/'); // ajusta o caminho das capas
    }
    const galeriaFormatada = galeria.map(fotoPath => fotoPath.replace(/\\/g, '/'));

    const salvarNoBanco = await Jogo.create({
        nome: nomeFormatado,
        genero: dados.genero || "Não informado",
        preco: Number(dados.preco) || 0.00,
        plataforma: plataformaFormatado,
        capa: capaFormatada,
        galeria: galeriaFormatada,
        userId: usuario.id,
        recursos: dados.recursos || []   
    })
    // retorna o objeto pronto para salvo no banco futuramente
    return salvarNoBanco
};

module.exports = processarNovoJogo