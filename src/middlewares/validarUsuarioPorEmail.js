const prisma = require('../prisma')

const verificarPropriedade= async (req, res, next)=>{
    try {

        const {email}= req.params;
        if(email === req.usuarioLogado.email){
            return next()
        }
        const usuarioAtual = await prisma.user.findUnique({
            where: {
                email: String(req.usuarioLogado.email)
            }
        })
        
        if(usuarioAtual && usuarioAtual.role === "admin"){
            const usuarioAlvo = await prisma.user.findUnique({
                where: {
                    email: String(email)
                }
            })
            if(usuarioAlvo && usuarioAlvo.role === "admin"){
                return res.status(403).json({erro: "Um administrador não pode alterar ou excluir outro administrador!"})
            }

        return next()
        }
        return res.status(403).json({message: "Apenas o proprio usuario ou admin podem alterar!"});

    } catch(error){
        return res.status(500).json({erro: "Erro interno ao verificar permissões!"})
    }
}

module.exports = verificarPropriedade;