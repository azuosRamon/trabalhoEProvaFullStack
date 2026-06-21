const validarSchema = (schema) => (req, res, next) => {
    const resultado = schema.safeParse(req.body);

    if(!resultado.success){
        const errosFormatados = resultado.error.issues.map( issue => ({
            campo: issue.path[0],
            mensagem:  issue.message
        }));
        
        return res.status(400).json({
            status: "Erro de validação.",
            erros: errosFormatados
        });
    }

    req.body = resultado.data;
    return next();
};

module.exports = validarSchema;