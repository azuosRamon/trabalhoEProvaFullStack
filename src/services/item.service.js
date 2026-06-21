const prisma = require('../prisma')


const processarNovoJogo = async (dados, usuario, capa) =>{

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

    const salvarNoBanco = await prisma.jogo.create({
        data:{
            nome: nomeFormatado,
            genero: dados.genero || "Não informado",
            preco: Number(dados.preco) || 0.00,
            plataforma: plataformaFormatado,
            capa: capaFormatada,
            userId: usuario.id
        },        
    })
    // retorna o objeto pronto para salvo no banco futuramente
    return salvarNoBanco
};

module.exports = processarNovoJogo