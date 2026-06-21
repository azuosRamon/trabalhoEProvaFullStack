const prisma = require('../prisma.js');
const Jogo = require('../models/jogo.model.js')

const validarDono = async (req, res, next)=>{
    try {
        const {id} = req.params;
        const userLogado = req.usuarioLogado;
        const jogo = await Jogo.findById(id);

        if(!jogo){
            return res.status(404).json({message: "Jogo não encontrado!"});
        };

        if(jogo.userId === userLogado.id){
            return next();
        };

        const usuarioAtual = await prisma.user.findUnique({
            
            where:{
                id: String(userLogado.id)
            }
        })

        if(usuarioAtual.role === "admin"){
            return next();
        }

        return res.status(403).json({message: "Acesso negado! Você precisa ser dono do jogo para alterar!", usuario: req.usuarioLogado})
    } catch(error){
        return res.status(500).json({erro: "Erro ao verificar proprietário do jogo!"})
    }
}

module.exports = validarDono;