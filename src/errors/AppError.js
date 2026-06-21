class AppError extends Error {
    constructor(mensagem, statusCode = 400){
        super(mensagem);
        this.statusCode = statusCode;
        this.isOperational = true;

        Error.captureStackTrace(this, this.constructor);
    }
}

module.exports = AppError;