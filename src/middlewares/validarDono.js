const AppError = require('../errors/AppError');
const prisma = require('../prisma');

/**
 * Middleware genérico para verificar se o usuário logado é dono do recurso
 * @param {object} model - O Model do mongoose ou do prisma(ex: Jogo, Veiculo)
 * @param {String} databaseType - O tipo do banco ('mongoose' ou 'prisma')
 * @param {string} idFieldName - O campo do banco que armazena a relacao do criador(default: 'userId')
 */

const validarDono = (model, databaseType = 'mongoose', idFieldName = 'userId') =>{
    return async (req, res, next) =>{
        try {
            const { id } = req.params;
            const userLogado = req.usuarioLogado;

            if(!userLogado){
                return next(new AppError("Usuário não autenticado!", 401));
            }

            let recurso = null;

            if(databaseType === 'mongoose'){
                recurso = await model.findById(id);
            }   else if(databaseType === 'prisma'){
                const idConvertido = isNan(id) ? id : Number(id);
                recurso = await model.findUnique({
                    where: {id: idConvertido}
                });
            }

            if(!recurso){
                return next(new AppError("Recurso não encontrado", 404));
            }

            const proprietarioId = recurso[idFieldName];

            if (proprietarioId === userLogado.id) {
                return next();
            }

            const usuarioCompleto = await prisma.user.findUnique({
                where: {id: String(userLogado.id)}
            });

            if(usuarioCompleto && usuarioCompleto.role === "admin"){
                return next();
            }
            return res.status(403).json({mensagem: "Acesso negado! Você precisa ser dono desse recurso para alterá-lo"});
        } catch(error){
            next(error);
        }
    };
};

module.exports = validarDono;