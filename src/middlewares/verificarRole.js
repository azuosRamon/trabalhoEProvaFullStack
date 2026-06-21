const AppError = require('../errors/AppError');

/**
 * Middleware de constrole de acesso por cargos(RBAC)
 * @param {string[]} rolesPermitidas - Array com os cargos autorizados (ex['admin', 'moderado'])
 */

const verificarRole = (rolesPermitidas)=>{
    return (req, res, next) => {
        const usuarioLogado = req.usuarioLogado;

        if(!usuarioLogado){
            return next(new AppError("Usuário não autenticado!", 401));
        }

        if(!rolesPermitidas.includes(usuarioLogado.role)){
            return next(new AppError("Acesso negado! Você não tem permissao para acessar esse recurso.", 403));
        }

        return next();
    }
}

module.exports = verificarRole;