const AppError = require('../errors/AppError');
const logger = require('../utils/logger');

const tratarErroPrisma =(err)=>{
    switch(err.code){
        case 'P2002':
            const campoDuplicado = err.meta?.target ? err.meta.target.join(',') : 'dado';
            return new AppError(`Este ${campoDuplicado} já está em uso.`, 400);
        case 'P2025':
            return new AppError(`O registro solicitado não foi encontrado.`, 404);
        default:
            return new AppError(`Erro no banco de dados relacional: ${err.message}`, 400);
            
    }
}

const tratarErroMongoose = (err) => {
    if (err.name === 'CastError'){
        return new AppError(`O parâmentro '${err.path}' informado possui um formato inválido para o banco de dados.`, 400);
    }
    if(err.name === 'ValidationError'){
        const mensagens = Object.values(err.errors).map( el => el.message).join(', ');
        return new AppError(`Erro de validação:  ${mensagens}`,400);
    }
    return err;
}


const errorHandler = (err, req, res, next) =>{
    let error = err;

    if (err.code && err.code.startsWith('P')){
        error = tratarErroPrisma(err);
    }
    
    if(err.name === 'CastError' || err.name === 'ValidationError'){
        error = tratarErroMongoose(err);
    }

    if (error instanceof AppError){
        return res.status(error.statusCode).json({
            status: "erro",
            mensagem: error.message
        });
    }

    logger.error(err, '[ERRO NÃO TRATADO PELO MIDWARE GLOBAL] ');

    res.status(500).json({
        status: "erro",
        mensagem: "Ocorreu um erro interno no servidor."
    });
};

module.exports = errorHandler;