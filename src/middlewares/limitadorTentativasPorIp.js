const rateLimit = require('express-rate-limit');

const limitadorTentativas = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 min
    max: 50,
    skip: (req, res) => process.env.NODE_ENV === 'test',
    message: {erro: "Muitas tentativas. tente novamente em 15 minutos."}
})

module.exports = limitadorTentativas;