const { Router } = require('express');
const itemController = require('../controllers/veiculo.controller.js');
const autenticacaoUsuario = require('../middlewares/userValidar.js');
const Veiculo = require('../models/veiculos.model.js');
const validarDono = require('../middlewares/validarDono.js'); // verficar forma de deixar generico
const validarSchema = require('../middlewares/validarSchema.js');
const itemSchema = require('../validators/veiculo.validator.js');
const upload = require('../middlewares/upload.js');

const routes = Router();

/**
 * @swagger
 * tags:
 *   name: Veículos
 *   description: API para gerenciamento de veículos (carros e motos)
 */

/**
 * @swagger
 * /veiculos:
 *   get:
 *     summary: Retorna uma lista de todos os veículos cadastrados (com paginação e filtros)
 *     tags: [Veículos]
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
 *         name: modelo
 *         schema:
 *           type: string
 *         description: Filtrar por modelo do veículo (busca parcial e case-insensitive)
 *       - in: query
 *         name: categoria
 *         schema:
 *           type: string
 *           enum: [Carro, Moto]
 *         description: Filtrar por categoria (Carro ou Moto)
 *       - in: query
 *         name: marca
 *         schema:
 *           type: string
 *         description: Filtrar por marca (busca parcial e case-insensitive)
 *       - in: query
 *         name: precoMin
 *         schema:
 *           type: number
 *         description: Filtrar por preço mínimo
 *       - in: query
 *         name: precoMax
 *         schema:
 *           type: number
 *         description: Filtrar por preço máximo
 *     responses:
 *       200:
 *         description: Lista de veículos retornada com sucesso
 */
routes.get('/', itemController.ler)

/**
 * @swagger
 * /veiculos/meus:
 *   get:
 *     summary: Retorna os veículos cadastrados pelo usuário logado
 *     tags: [Veículos]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de veículos do usuário logado
 *       401:
 *         description: Não autenticado
 */
routes.get('/meus', autenticacaoUsuario, itemController.meusItens);

/**
 * @swagger
 * /veiculos/usuario/{email}:
 *   get:
 *     summary: Retorna os veículos criados por um usuário específico (via e-mail)
 *     tags: [Veículos]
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
 *         description: Lista de veículos do usuário específico
 *       401:
 *         description: Não autenticado
 *       404:
 *         description: Usuário não encontrado
 */
routes.get('/usuario/:email', autenticacaoUsuario, itemController.emailItens);

/**
 * @swagger
 * /veiculos/{id}:
 *   get:
 *     summary: Busca os detalhes de um veículo pelo ID
 *     tags: [Veículos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID do veículo
 *     responses:
 *       200:
 *         description: Veículo encontrado com sucesso
 *       404:
 *         description: Veículo não encontrado
 */
routes.get('/:id',  itemController.buscar)

/**
 * @swagger
 * /veiculos:
 *   post:
 *     summary: Cadastra um novo veículo
 *     tags: [Veículos]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - modelo
 *               - categoria
 *               - marca
 *               - anoFabricado
 *               - anoModelo
 *               - preco
 *             properties:
 *               modelo:
 *                 type: string
 *                 example: Corolla
 *               categoria:
 *                 type: string
 *                 enum: [Carro, Moto]
 *                 example: Carro
 *               marca:
 *                 type: string
 *                 example: Toyota
 *               anoFabricado:
 *                 type: integer
 *                 example: 2022
 *               anoModelo:
 *                 type: integer
 *                 example: 2023
 *               preco:
 *                 type: number
 *                 example: 120000.00
 *               recursos:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["Ar-condicionado", "Direção Hidráulica"]
 *     responses:
 *       201:
 *         description: Veículo cadastrado com sucesso
 *       400:
 *         description: Erro de validação
 *       401:
 *         description: Não autenticado
 */
routes.post('/', autenticacaoUsuario, upload.fields([{name: 'capa', maxCount: 1}, {name: 'galeria', maxCount: 5}]), validarSchema(itemSchema), itemController.criar)

/**
 * @swagger
 * /veiculos/{id}:
 *   put:
 *     summary: Atualiza um veículo existente
 *     tags: [Veículos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID do veículo
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               modelo:
 *                 type: string
 *                 example: Corolla Modificado
 *               categoria:
 *                 type: string
 *                 enum: [Carro, Moto]
 *                 example: Carro
 *               marca:
 *                 type: string
 *                 example: Toyota
 *               anoFabricado:
 *                 type: integer
 *                 example: 2022
 *               anoModelo:
 *                 type: integer
 *                 example: 2023
 *               preco:
 *                 type: number
 *                 example: 125000.00
 *               recursos:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       202:
 *         description: Veículo atualizado com sucesso
 *       401:
 *         description: Não autenticado
 *       403:
 *         description: Acesso negado (não é dono do recurso)
 *       404:
 *         description: Veículo não encontrado
 */
routes.put('/:id', autenticacaoUsuario, validarDono(Veiculo, 'mongoose'), upload.fields([{name: 'capa', maxCount: 1}, {name: 'galeria', maxCount: 5}]), validarSchema(itemSchema), itemController.atualizar)

/**
 * @swagger
 * /veiculos/{id}:
 *   delete:
 *     summary: Remove um veículo cadastrado
 *     tags: [Veículos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID do veículo
 *     responses:
 *       202:
 *         description: Veículo removido com sucesso
 *       401:
 *         description: Não autenticado
 *       403:
 *         description: Acesso negado (não é dono do recurso)
 *       404:
 *         description: Veículo não encontrado
 */
routes.delete('/:id', autenticacaoUsuario, validarDono(Veiculo, 'mongoose'), itemController.deletar)


module.exports = routes;