const validarJogo = (req, res, next)=>{
    const {nome, genero, plataforma, preco} = req.body;
    // se o cliente não enviar o nome é barrado antes de gastar mais processamento
    if(!nome){
        return res.status(400).json({erro: "Nome do jogo é obrigatorio no middleware"});
    }

    // se passar na validacao, chamamos o next() para seguir viajem
    next();
};

module.exports = validarJogo