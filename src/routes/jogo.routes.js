const { Router } = require('express');
const jogoController = require('../controllers/jogoMongo.controller.js');
const validarJogo = require('../middlewares/validarJogo.js');
const autenticacaoUsuario = require('../middlewares/userValidar.js');
const validarDono = require('../middlewares/validarDonoDoJogo.js');
const validarSchema = require('../middlewares/validarSchema.js');
const jogoSchema = require('../validators/jogo.validator.js');
const upload = require('../middlewares/upload.js')

const jogoRoutes = Router();

/**
 * @swagger
 * tags:
 *   name: Jogos
 *   description: API para gerenciamento de jogos
 */

/**
 * @swagger
 * /jogo:
 *   get:
 *     summary: Retorna uma lista de todos os jogos cadastrados (com paginação e filtros)
 *     tags: [Jogos]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Número da página
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Quantidade de itens por página
 *       - in: query
 *         name: nome
 *         schema:
 *           type: string
 *         description: Filtrar por nome do jogo (busca parcial e case-insensitive)
 *       - in: query
 *         name: genero
 *         schema:
 *           type: string
 *         description: Filtrar por gênero (busca exata)
 *       - in: query
 *         name: plataforma
 *         schema:
 *           type: string
 *         description: Filtrar por plataforma (busca exata)
 *     responses:
 *       200:
 *         description: Lista de jogos retornada com sucesso
 */
jogoRoutes.get('/', jogoController.ler)

/**
 * @swagger
 * /jogo/meus:
 *   get:
 *     summary: Retorna os jogos cadastrados pelo usuário logado
 *     tags: [Jogos]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de jogos do usuário logado
 *       401:
 *         description: Não autenticado
 */
jogoRoutes.get('/meus', autenticacaoUsuario, jogoController.meusItens);

/**
 * @swagger
 * /jogo/usuario/{email}:
 *   get:
 *     summary: Retorna os jogos criados por um usuário específico (via e-mail)
 *     tags: [Jogos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: email
 *         required: true
 *         schema:
 *           type: string
 *         description: E-mail do usuário
 *     responses:
 *       200:
 *         description: Lista de jogos do usuário específico
 *       401:
 *         description: Não autenticado
 *       404:
 *         description: Usuário não encontrado
 */
jogoRoutes.get('/usuario/:email', autenticacaoUsuario, jogoController.emailItens);

/**
 * @swagger
 * /jogo/{id}:
 *   get:
 *     summary: Busca os detalhes de um jogo pelo ID
 *     tags: [Jogos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID do jogo
 *     responses:
 *       200:
 *         description: Jogo encontrado com sucesso
 *       404:
 *         description: Jogo não encontrado
 */
jogoRoutes.get('/:id',  jogoController.buscar)

/**
 * @swagger
 * /jogo:
 *   post:
 *     summary: Cadastra um novo jogo
 *     tags: [Jogos]
 *     security:
 *       - bearerAuth: [] # Exige o Token de login configurado no Passo 2
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nome
 *               - plataforma
 *               - preco
 *             properties:
 *               nome:
 *                 type: string
 *                 example: Minecraft
 *               genero:
 *                 type: string
 *                 example: Sandbox
 *               plataforma:
 *                 type: string
 *                 example: PC
 *               preco:
 *                 type: number
 *                 example: 99.90
 *     responses:
 *       201:
 *         description: Jogo cadastrado com sucesso
 *       400:
 *         description: Erro de validação de dados
 *       401:
 *         description: Não autenticado ou token inválido
 */
jogoRoutes.post('/', autenticacaoUsuario, upload.fields([{name: 'capa', maxCount: 1}, {name: 'galeria', maxCount: 5}]), validarSchema(jogoSchema), jogoController.criar)

/**
 * @swagger
 * /jogo/{id}:
 *   put:
 *     summary: Atualiza um jogo existente
 *     tags: [Jogos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID do jogo
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nome:
 *                 type: string
 *                 example: Minecraft Modificado
 *               genero:
 *                 type: string
 *                 example: Sandbox
 *               plataforma:
 *                 type: string
 *                 example: PC
 *               preco:
 *                 type: number
 *                 example: 89.90
 *     responses:
 *       202:
 *         description: Jogo atualizado com sucesso
 *       401:
 *         description: Não autenticado
 *       403:
 *         description: Acesso negado (não é dono do recurso)
 *       404:
 *         description: Jogo não encontrado
 */
jogoRoutes.put('/:id', autenticacaoUsuario, validarDono, upload.fields([{name: 'capa', maxCount: 1}, {name: 'galeria', maxCount: 5}]), validarSchema(jogoSchema), jogoController.atualizar)

/**
 * @swagger
 * /jogo/{id}:
 *   delete:
 *     summary: Remove um jogo cadastrado
 *     tags: [Jogos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID do jogo
 *     responses:
 *       202:
 *         description: Jogo removido com sucesso
 *       401:
 *         description: Não autenticado
 *       403:
 *         description: Acesso negado (não é dono do recurso)
 *       404:
 *         description: Jogo não encontrado
 */
jogoRoutes.delete('/:id', autenticacaoUsuario, validarDono, jogoController.deletar)


module.exports = jogoRoutes;