const { 
    cadastrarUsuarioService, 
    logarUsuarioService,
    refreshSessionService,
    logoutUsuarioService,
    resetarSenhaService,
    solicitarRecuperacaoSenhaService
} = require('../services/user.service');
const prisma = require('../prisma')
const obterPaginacao = require('../utils/obterPaginacao');
const { enviarEmailBoasVindasJob, enviarEmailRecuperacaoJob} = require('../queues/emailQueue');


class User{
    async criar(req, res){
        const novoUsuario = await cadastrarUsuarioService(req.body);

        await enviarEmailBoasVindasJob(novoUsuario.nome, novoUsuario.email);

        return res.status(201).json({
            mensagem: "Usuário cadastrado com sucesso!",
            id: novoUsuario.id,
            email: novoUsuario.email,
            nome: novoUsuario.nome,
            role: novoUsuario.role
        });
    };
    async ler(req, res){
        const {page, limit, skip, sort, order } = obterPaginacao(req.query, 'criadoEm');

        const {busca} = req.query;

        const queryBusca = busca ? {
            OR: [
                {nome: {contains: busca, mode: 'insensitive'}},
                {email: { contains: busca, mode: 'insensitive'}}
            ]
        } : {};

            const resultado = await prisma.user.findMany({
                where: queryBusca,
                skip: skip,
                take: limit,
                orderBy: [
                    {[sort]: order},
                    { id: 'asc'}
                ],
                select:{
                    nome: true,
                    email: true,
                    role: true,
                    criadoEm: true
                }
            });

            const totalItens = await prisma.user.count();
            const totalPaginas = Math.ceil(totalItens / limit);

            
            return res.status(200).json({
                usuarios: resultado,
                paginacao: {
                    paginaAtual: page,
                    itensPorPagina: limit,
                    totalItens,
                    totalPaginas
                }
            });
    }

    async buscar(req, res){
        const { email } = req.params;
        const item = await prisma.user.findUnique({
            where: {
                email: String(email)
            },
            select:{
                    nome: true,
                    email: true,
                    role: true,
                    criadoEm: true
                }
        })
        if(!item){
            throw new AppError("Usuário não encontrado", 404);
        }
        return res.status(200).json(item)
    }

    async deletar(req, res){
        const {email}= req.params;
        const usuarioDeletado = await prisma.user.delete({
            where:{
                email: String(email)
            }
        })
        return res.status(202).json({message: "Usuario deletado com sucesso!",
            usuario: usuarioDeletado
        })
        
    }

    async atualizar(req, res){
        const {email} = req.params;
        
        const updateData = {
            nome: req.body.nome
        };

        if(req.body.role && req.usuarioLogado.role === 'admin'){
            updateData.role = req.body.role;
        };


        const usuarioAtualizado = await prisma.user.update({
            where:{
                email: String(email)
            },
            data: updateData,
            select:{
                    nome: true,
                    email: true,
                    role: true,
                    criadoEm: true
                }
        })
        if(!usuarioAtualizado){
            return res.status(404).json({message: "Usuário não encontrado!"});
        };
        return res.status(200).json({message: "Usuário atualizado!", dados: usuarioAtualizado})
    }


    async login(req, res){
            const {email, password} = req.body;

            const { acessToken, refreshToken } = await logarUsuarioService({email, password});

            res.cookie('refreshToken', refreshToken,{
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                maxAge: 7* 24 * 60 * 60* 1000
            });

            return res.status(200).json({
                mensagem: "Usuario logado com sucesso!",
                acessToken
            });
    }
    async refresh(req, res){
        const tokenRecebido = req.cookies.refreshToken;

        const { acessToken, refreshToken } = await refreshSessionService(tokenRecebido);

        res.cookie('refreshToken', refreshToken,{
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 7* 24 * 60 * 60 * 1000
        });

        return res.status(200).json({acessToken});

    }

    async logout(req, res) {
        const tokenRecebido = req.cookies.refreshToken;

        await logoutUsuarioService(tokenRecebido);

        res.clearCookie('refreshToken');

        return res.status(200).json({mensagem: "Deslogado com sucesso!"});
    }

    async esqueciSenha(req, res){
        const { email } = req.body;

        const token = await solicitarRecuperacaoSenhaService(email);
        if(token){
            await enviarEmailRecuperacaoJob(email, token);
        }

        return res.status(200).json({mensagem: "Se o email informado estiver cadastrado, um link de recuperação foi enviado."});

    }
    async resetarSenha(req, res){
        const token = req.query.token || req.body.token;

        const { novaSenha } = req.body;

        await resetarSenhaService(token, novaSenha);

        return res.status(200).json({
            mensagem: "Senha alterada com sucesso! Você já pode fazer login com sua nova senha."
        })
    }
}

module.exports = new User()