const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET;

const autenticacaoUsuario = (req, res, next) =>{

    const authHeader = req.headers.authorization;

    if(!authHeader){
        return res.status(401).json({erro: "token não fornecido!"});
    }
    
    const partes = authHeader.split(' ');
    
    if(partes.length !== 2 || partes[0] !== 'Bearer'){
        return res.status(401).json({erro: "token mal formatado!"});
    }
    
    
    const token = partes[1];
    try {
        const dadosDecodificados = jwt.verify(token, JWT_SECRET);
        
        req.usuarioLogado = dadosDecodificados;
        
        return next();
        
    } catch(error){
        return res.status(401).json({erro: "token invalido ou expirado!"});
    }
}

module.exports = autenticacaoUsuario;