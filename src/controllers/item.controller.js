const processarNovoJogo = require('../services/item.service.js');
const prisma = require('../prisma.js');

const itemName = "Jogo"
const database = prisma.jogo


class Itens {
    async criar(req, res){
        try{
            console.log(" req.file =", req.file);
            const capaPath = req.file ? req.file.path : null;
            console.log('capa', capaPath)
            const novoItem = await processarNovoJogo(req.body, req.usuarioLogado, capaPath);
            res.status(201).json({
                messagem: `${itemName} adicionado com sucesso!`,
                dados: novoItem
            })
        } catch (error){
            res.status(400).json({erro: error.message})
        }
        
    }
    
    async ler(req, res){
        try{
            const itens = await database.findMany({
                include: {
                    usuario: {
                        select: {
                            nome: true,
                            email: true
                        }
                    }
                }
            });
            const user = req.usuarioLogado
            return res.status(200).json({usuario: user, jogos: itens})
        } catch (error){
            res.status(400).json({erro: error.message})
        }
    }
    
    
    
    async buscar(req, res){
        try{
            const {id} = req.params;
            const item = await database.findUnique({
                where: {
                    id: Number(id)
                }
            })
        if(!item){
            return res.status(404).json({message: `${itemName} não encontrado`})
        }
        
        return res.status(200).json(item)
    } catch (error){
        res.status(400).json({erro: error.message})
    }
    }
    
    async atualizar(req, res){
        try{
            const {id} = req.params
            const { nome, genero, plataforma, preco } = req.body
            const item = await database.update({
                where: {
                    id: Number(id)
                },
                data: {
                    nome,
                    genero,
                    plataforma,
                    preco
                }
            })
            
            return res.status(202).json(item)
        } catch (error){
            res.status(400).json({erro: error.message})
        }
        
    }
    
    async deletar(req, res){
        try{
            const {id} = req.params;
            const item = await database.delete({
                where: {
                    id: Number(id)
                }
            })
            return res.status(202).json({
                messagem: `${itemName} Removido`,
                dados: item
            })
        } catch (error){
        res.status(400).json({erro: error.message})
    }
}
}
module.exports = new Itens()