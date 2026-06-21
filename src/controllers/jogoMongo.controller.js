const processarNovoJogo = require('../services/jogoMongo.service.js');
const Jogo = require('../models/jogo.model.js');
const deletarArquivo = require('../utils/deletarArquivo.js');
const AppError = require('../errors/AppError.js');
const prisma = require('../prisma.js');
const redisCache = require('../utils/redisCache.js');
const obterPaginacao = require('../utils/obterPaginacao');
const { $output } = require('zod');



const itemName = "Jogo"
const database = Jogo
const cacheKey = 'jogos:todos';

class Itens {
    async criar(req, res, next){
        try{
            const capaPath = req.files?.capa ? req.files.capa[0].path : null;
            const galeriaPaths = req.files?.galeria ? req.files.galeria.map(file => file.path) : []

            const novoItem = await processarNovoJogo(req.body, req.usuarioLogado, capaPath, galeriaPaths);
            await redisCache.invalidarCache(cacheKey);
            res.status(201).json({
                messagem: `${itemName} adicionado com sucesso!`,
                dados: novoItem
            })
        } catch (error){
            if(req.files){
                if(req.files.capa){
                    await deletarArquivo(req.files.capa[0].path);
                }
                if(req.files.galeria){
                    for(const file of req.files.galeria){
                        await deletarArquivo(file.path)
                    }
                }
            }
            next(error);
        }
        
    }
    
    async ler(req, res){
        const {page, limit, skip, sort, order} = obterPaginacao(req.query, 'createdAt');

        const {nome, plataforma, genero, precoMax, precoMin} = req.query;

        const queryBusca = {};

        if(nome){
            queryBusca.nome = {$regex: nome, $options: 'i'};
        }
        if(plataforma){
            queryBusca.plataforma = { $regex: `^${plataforma}$`, $options: 'i'};
        }
        if(genero){
            queryBusca.genero = {$regex: `^${genero}$`, $options: 'i'};
        }
        if(precoMin && !isNaN(precoMin)){
            queryBusca.preco= {... queryBusca.preco, $gte: Number(precoMin)};
        }
        if(precoMax && !isNaN(precoMax)){
            queryBusca.preco = {...queryBusca.preco, $lte: Number(precoMax)};
        }

        const filtroNome = nome || '';
        const filtroPlataforma = plataforma || '';
        const filtroGenero = genero || '';
        const filtroPrecoMax = precoMax || '';
        const filtroPrecoMin = precoMin || '';

        const cacheKeyDinamic = `jogos:todos:page_${page}_limit${limit}_sort_${sort}_order_${order}_nome_${filtroNome}_plat_${filtroPlataforma}_gen_${filtroGenero}_max_${filtroPrecoMax}_min_${filtroPrecoMin}`;

        const cache = await redisCache.buscarCache(cacheKeyDinamic);

        if(cache){
            return res.status(200).json(cache)
        }

        const itens = await database.find(queryBusca)
            .sort({[sort]: order, _id: 'asc'})
            .skip(skip)
            .limit(limit);

        const userIds = [...new Set(itens.map(item => item.userId))];

        const usuarios = await prisma.user.findMany({
            where:{
                id: {in: userIds}
            },
            select:{
                id: true,
                nome: true,
                email: true
            }
        });

        const usuariosMap = {};
        usuarios.forEach(user => {
            usuariosMap[user.id]= user
        })

        const itemComDono = itens.map(item =>{
            const itemObj = item.toObject();
            itemObj.usuario = usuariosMap[item.userId] || {mensagem: "Usuário não encontrado"};
            return itemObj;
        })


        const totalItens = await database.countDocuments(queryBusca);
        const totalPaginas = Math.ceil(totalItens / limit);

        const user = req.usuarioLogado;
        
        const resposta = { 
            usuario: user,
             jogos: itemComDono,
             paginacao: {
                paginaAtual:page,
                itensPorPagina:limit,
                totalItens,
                totalPaginas
             }
            
            }

        redisCache.salvarCache(cacheKeyDinamic, resposta)
       
        
        return res.status(200).json({usuario: user, jogos: itens})
    }
    
    
    
    async buscar(req, res){
            const {id} = req.params;
            const item = await database.findById(id)
        if(!item){
            throw new AppError(`${itemName} não encontrado`, 404);
        }

        const usuarioCriador = await prisma.user.findUnique({
            where: {
                id: item.userId
            },
            select:{
                nome: true,
                email: true,
                role: true
            }
        })

        const itemComUsuario = item.toObject();
        itemComUsuario.usuario = usuarioCriador || {mensagem: "Criador não encontrado ou deletado"}
        
        return res.status(200).json(itemComUsuario)
    }
    
    async atualizar(req, res, next){
        let capaAntigaParaDeletar = null;
        let galeriaAntigaParaDeletar = [];

        try{
            const {id} = req.params
            //const { nome, genero, plataforma, preco } = req.body
            const dadosAtualizados = {...req.body};
            if(req.files){
                const jogoExistente = await database.findById(id);
                if(!jogoExistente){
                    throw new AppError(`${itemName} não encontrado`, 404);
                }
                if(req.files.capa){
                    dadosAtualizados.capa = req.files.capa[0].path;
                    capaAntigaParaDeletar= jogoExistente.capa;
                }
                if(req.files.galeria){
                    dadosAtualizados.galeria = req.files.galeria.map(file => file.path);
                    galeriaAntigaParaDeletar = jogoExistente.galeria || [];
                }                
            };

            const item = await database.findByIdAndUpdate(
                id,
                dadosAtualizados,
                {
                    new: true,
                    runValidators: true
                }
            )
            if (capaAntigaParaDeletar){
                await deletarArquivo(capaAntigaParaDeletar);
            }

            if(galeriaAntigaParaDeletar.length >0){
                for (const foto of galeriaAntigaParaDeletar){
                    await deletarArquivo(foto);
                }
            }

            await redisCache.invalidarCache(cacheKey);
            return res.status(202).json(item)
        } catch (error){
            
            if(req.files){
                if(req.files.capa){
                    await deletarArquivo(req.files.capa[0].path);
                }
                if(req.files.galeria){
                    for(const file of req.files.galeria){
                        await deletarArquivo(file.path);
                    }
                }
            }
            next(error);
        }
        
    }
    async meusItens(req, res){
        const user = req.usuarioLogado;
        const resultado = await database.find({userId: user.id});
        if(!resultado){
            throw new AppError(`Nenhum ${itemName} encontrado!`, 404);
        }
        return res.status(200).json(resultado)
    }

    async emailItens(req, res){
        const {email} = req.params;
        const user = await prisma.user.findUnique({
            where: {email: String(email)}
        })
        if(!user){
            throw new AppError("Usuário não encontrado!", 404);
        }
        
        const resultado = await database.find({userId: user.id});

        if(!resultado){
            throw new AppError(`Nenhum ${itemName} encontrado!`, 404);
        }
        return res.status(200).json(resultado)

    }
    async deletar(req, res){
        const {id} = req.params;
        const item = await database.findByIdAndDelete(id)

        if(!item){
            throw new AppError(`${itemName} não encontrado`, 404);
        }

        if(item.capa){
            await deletarArquivo(item.capa);
        }
        if(item.galeria && item.galeria.length > 0){
            for(const foto of item.galeria){
                await deletarArquivo(foto);
            }
        }
        await redisCache.invalidarCache(cacheKey);
        return res.status(202).json({
            messagem: `${itemName} Removido`,
            dados: item
        })
}
}
module.exports = new Itens()