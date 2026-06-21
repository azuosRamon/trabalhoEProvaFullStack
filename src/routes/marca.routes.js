const { Router } = require('express');
const itemController = require('../controllers/marca.controller.js');
const autenticacaoUsuario = require('../middlewares/userValidar.js');
const Marca = require('../models/marca.model.js')
const validarDono = require('../middlewares/validarDono.js'); 
const validarSchema = require('../middlewares/validarSchema.js');
const itemSchema = require('../validators/marca.validator.js');
const upload = require('../middlewares/upload.js')
const routes = Router();

/**
 * @swagger
 * tags:
 *   name: Marcas
 *   description: API para gerenciamento de marcas
 */

/**
 * @swagger
 * /marcas:
 *   get:
 *     summary: Retorna uma lista de todas as marcas cadastradas (com paginação e filtros)
 *     tags: [Marcas]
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
 *         description: Filtrar por nome da marca (busca parcial e case-insensitive)
 *       - in: query
 *         name: categoria
 *         schema:
 *           type: string
 *         description: Filtrar por categoria (busca exata)
 *       - in: query
 *         name: descricao
 *         schema:
 *           type: string
 *         description: Filtrar por descrição (busca exata)
 *     responses:
 *       200:
 *         description: Lista de marcas retornada com sucesso
 */
routes.get('/', itemController.ler)

/**
 * @swagger
 * /marcas/meus:
 *   get:
 *     summary: Retorna as marcas criadas pelo usuário logado
 *     tags: [Marcas]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de marcas do usuário
 *       401:
 *         description: Não autenticado
 */
routes.get('/meus', autenticacaoUsuario, itemController.meusItens);

/**
 * @swagger
 * /marcas/usuario/{email}:
 *   get:
 *     summary: Retorna as marcas criadas por um usuário específico (via e-mail)
 *     tags: [Marcas]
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
 *         description: Lista de marcas do usuário específico
 *       401:
 *         description: Não autenticado
 *       404:
 *         description: Usuário não encontrado
 */
routes.get('/usuario/:email', autenticacaoUsuario, itemController.emailItens);

/**
 * @swagger
 * /marcas/{id}:
 *   get:
 *     summary: Busca os detalhes de uma marca pelo seu ID
 *     tags: [Marcas]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID da marca
 *     responses:
 *       200:
 *         description: Marca encontrada com sucesso
 *       404:
 *         description: Marca não encontrada
 */
routes.get('/:id',  itemController.buscar)

/**
 * @swagger
 * /marcas:
 *   post:
 *     summary: Cadastra uma nova marca
 *     tags: [Marcas]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nome
 *               - categoria
 *               - anoOrigem
 *             properties:
 *               nome:
 *                 type: string
 *                 example: Toyota
 *               categoria:
 *                 type: string
 *                 example: Automobilística
 *               anoOrigem:
 *                 type: integer
 *                 example: 1937
 *               descricao:
 *                 type: string
 *                 example: Fabricante japonesa de automóveis
 *               recursos:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["Segurança", "Durabilidade"]
 *     responses:
 *       201:
 *         description: Marca cadastrada com sucesso
 *       400:
 *         description: Erro de validação
 *       401:
 *         description: Não autenticado
 */
routes.post('/', autenticacaoUsuario, upload.fields([{name: 'capa', maxCount: 1}, {name: 'galeria', maxCount: 5}]), validarSchema(itemSchema), itemController.criar)

/**
 * @swagger
 * /marcas/{id}:
 *   put:
 *     summary: Atualiza uma marca existente
 *     tags: [Marcas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID da marca
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nome:
 *                 type: string
 *                 example: Toyota Modificada
 *               categoria:
 *                 type: string
 *                 example: Automobilística
 *               anoOrigem:
 *                 type: integer
 *                 example: 1937
 *               descricao:
 *                 type: string
 *                 example: Descrição atualizada
 *               recursos:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       202:
 *         description: Marca atualizada com sucesso
 *       401:
 *         description: Não autenticado
 *       403:
 *         description: Acesso negado (não é dono do recurso)
 *       404:
 *         description: Marca não encontrada
 */
routes.put('/:id', autenticacaoUsuario, validarDono(Marca, 'mongoose'), upload.fields([{name: 'capa', maxCount: 1}, {name: 'galeria', maxCount: 5}]), validarSchema(itemSchema), itemController.atualizar)

/**
 * @swagger
 * /marcas/{id}:
 *   delete:
 *     summary: Remove uma marca cadastrada
 *     tags: [Marcas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID da marca
 *     responses:
 *       202:
 *         description: Marca removida com sucesso
 *       401:
 *         description: Não autenticado
 *       403:
 *         description: Acesso negado (não é dono do recurso)
 *       404:
 *         description: Marca não encontrada
 */
routes.delete('/:id', autenticacaoUsuario, validarDono(Marca, 'mongoose'), itemController.deletar)


module.exports = routes;