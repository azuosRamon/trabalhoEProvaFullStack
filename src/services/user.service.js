const prisma = require('../prisma');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const AppError = require('../errors/AppError');
const crypto = require('crypto');

const deletarUsuarioService = async (usuarioDados)=>{

}

const cadastrarUsuarioService = async (usuarioDados)=>{
    const {nome, email, password, role} = usuarioDados;

    const usuarioExistente = await prisma.user.findUnique({
        where: {
            email
        }
    });
    if (usuarioExistente){
        throw new AppError("Este e-mail já está cadastrado!", 400);
    }

    const gerarSal = await bcrypt.genSalt(10);

    const senhaCriptografada = await bcrypt.hash(password, gerarSal);

    return await prisma.user.create({
        data:{
            nome,
            email,
            password: senhaCriptografada,
            role
        },
    });
}

const JWT_SECRET = process.env.JWT_SECRET;
 

const logarUsuarioService = async (loginDados) => {
    const {email, password} = loginDados;

    const user = await prisma.user.findUnique({
        where:{
            email
        }
    });

    if(!user){
        throw new AppError("Email ou senha inválidos!", 401);
    }

    const passwordOk = await bcrypt.compare(password, user.password);

    if(!passwordOk){
        throw new AppError("Email ou senha inválidos!", 401);
    }

    const acessToken = await jwt.sign(
        {id: user.id, email: user.email, role: user.role},
        JWT_SECRET,
        {expiresIn: '15m'}
    );
    const refreshToken = jwt.sign(
        {id: user.id},
        JWT_SECRET,
        { expiresIn: '7d'}
    )

    await prisma.user.update({
        where: {id:user.id},
        data:{
            refreshToken
        }
    });

    return { acessToken, refreshToken };

}

const refreshSessionService = async (tokenRecebido) =>{
    if(!tokenRecebido){
        throw new AppError("Sessão expirada ou token não fornecido!", 401);
    }
    try {
        //valida o refresh token
        const dadosDecodificados = jwt.verify(tokenRecebido, JWT_SECRET);
        //busca o usuario
        const user = await prisma.user.findUnique({where:{ id: dadosDecodificados.id }});
        //verifica se o token ta igual no banco
        if(!user || user.refreshToken !==tokenRecebido){
            throw new AppError("Token inválido ou sessão expirada!", 401);
        }
        // gera um novo acess token
        const novoAccessToken = jwt.sign(
            {id: user.id, email: user.email, role: user.role},
            JWT_SECRET,
            {expiresIn: '15m'}
        );
        //rotacao de refresh token
        const novoRefreshToken = jwt.sign(
            {id: user.id},
            JWT_SECRET,
            {expiresIn: '7d'}
        );
        //atualiza o banco com o novo refresh
        await prisma.user.update({
            where: {id:user.id},
            data: { refreshToken: novoRefreshToken}
        })
        return {acessToken: novoAccessToken, refreshToken: novoRefreshToken};
    } catch(error) {
        throw new AppError("Sessão inválida ou expirada!", 401);
    }
}

const logoutUsuarioService = async (tokenRecebido) =>{
    if(!tokenRecebido) return;

    try {
        const dadosDecodificados = jwt.verify(tokenRecebido, JWT_SECRET);

        // remove o refresh para invalidar a sessao
        await prisma.user.update({
            where: {id: dadosDecodificados.id},
            data: {refreshToken: null}
        });

    } catch(error){

    }
}

const solicitarRecuperacaoSenhaService = async(email)=>{
    const user = await prisma.user.findUnique({
        where: {email}
    });
    //por pratica de segurança na owasp! não rentorna erro se o usuário não existir, evitando que invasorem saibam quais emails estao cadastrados no sistema
    if(!user){
        return null;
    }
    const token = crypto.randomBytes(20).toString('hex');

    const expiraEm = new Date(Date.now() + 3600000); //1 hora em milisegundos

    await prisma.user.update({
        where: {
            id: user.id
        },
        data: {
            passwordResetToken: token,
            passwordResetExpires: expiraEm
        }
    });

    return token;
}

const resetarSenhaService = async (token, novaSenha) =>{
    if (!token || !novaSenha){
        throw new AppError("O token e a nova senha são obrigatórios", 400);
    }
        const user = await prisma.user.findFirst({
            where: {
                passwordResetToken: token,
                passwordResetExpires: {
                    gt: new Date()
                }
            }
        });
        if(!user){
            throw new AppError("O token fornecido é inválido ou já expirou", 400);
        };
        const gerarSal = await bcrypt.genSalt(10);
        const senhaCriptografada = await bcrypt.hash(novaSenha, gerarSal);

        await prisma.user.update({
            where: {id: user.id},
            data: {
                password: senhaCriptografada,
                passwordResetToken: null,
                passwordResetExpires: null
            }
        });
    
}

module.exports = {
    cadastrarUsuarioService, 
    logarUsuarioService,
    refreshSessionService,
    logoutUsuarioService,
    solicitarRecuperacaoSenhaService,
    resetarSenhaService
};