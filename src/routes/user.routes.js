const express = require('express');
const usuario = require('../controllers/user.controller.js');
const autenticacaoUsuario = require('../middlewares/userValidar');
const verificarPropriedade = require('../middlewares/validarUsuarioPorEmail.js');
const validarSchema = require('../middlewares/validarSchema.js');
const verificarRole = require('../middlewares/verificarRole.js')
const {userSchema, resetPasswordSchema} = require('../validators/user.validator.js');
const limitadorTentativas = require('../middlewares/limitadorTentativasPorIp.js');

const userRoutes = express.Router();

/**
 * @swagger
 * tags:
 *   name: Usuários
 *   description: API para gerenciamento e autenticação de usuários
 */

/**
 * @swagger
 * /user:
 *   get:
 *     summary: Retorna a lista de todos os usuários cadastrados (Apenas Admin)
 *     tags: [Usuários]
 *     security:
 *       - bearerAuth: []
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
 *         description: Limite de registros por página
 *       - in: query
 *         name: busca
 *         schema:
 *           type: string
 *         description: Termo de busca para filtrar por nome ou e-mail
 *     responses:
 *       200:
 *         description: Lista de usuários obtida com sucesso
 *       401:
 *         description: Não autenticado
 *       403:
 *         description: Acesso negado (não é admin)
 */
userRoutes.get('/', autenticacaoUsuario, verificarRole(['admin']), usuario.ler)

/**
 * @swagger
 * /user/cadastro:
 *   post:
 *     summary: Cadastra um novo usuário no sistema
 *     tags: [Usuários]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nome
 *               - email
 *               - password
 *             properties:
 *               nome:
 *                 type: string
 *                 example: João Silva
 *               email:
 *                 type: string
 *                 example: joao@gmail.com
 *               password:
 *                 type: string
 *                 example: senhaTe$te1
 *               role:
 *                 type: string
 *                 enum: [user]
 *                 default: user
 *                 example: user
 *     responses:
 *       201:
 *         description: Usuário cadastrado com sucesso
 *       400:
 *         description: Erro de validação de dados ou e-mail já em uso
 */
userRoutes.post('/cadastro', limitadorTentativas, validarSchema(userSchema), usuario.criar);


/**
 * @swagger
 * /user/login:
 *   post:
 *     summary: Realiza o login do usuário
 *     tags: [Usuários]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: joao@gmail.com
 *               password:
 *                 type: string
 *                 example: senhaTe$te1
 *     responses:
 *       200:
 *         description: Usuário autenticado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 mensagem:
 *                   type: string
 *                 acessToken:
 *                   type: string
 *       401:
 *         description: Email ou senha inválidos
 */
userRoutes.post('/login', limitadorTentativas, usuario.login);

/**
 * @swagger
 * /user/refresh:
 *   post:
 *     summary: Atualiza o token de acesso (AccessToken) usando o token de atualização (RefreshToken) nos cookies
 *     tags: [Usuários]
 *     responses:
 *       200:
 *         description: Novo token de acesso gerado com sucesso
 *       401:
 *         description: Sessão expirada ou token inválido
 */
userRoutes.post('/refresh', usuario.refresh);

/**
 * @swagger
 * /user/logout:
 *   post:
 *     summary: Desloga o usuário e limpa os cookies de sessão
 *     tags: [Usuários]
 *     responses:
 *       200:
 *         description: Usuário deslogado com sucesso
 */
userRoutes.post('/logout', usuario.logout)

/**
 * @swagger
 * /user/esqueci-senha:
 *   post:
 *     summary: Envia um e-mail de recuperação de senha com um token
 *     tags: [Usuários]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 example: joao@gmail.com
 *     responses:
 *       200:
 *         description: Mensagem de link de recuperação enviado
 */
userRoutes.post('/esqueci-senha', usuario.esqueciSenha);

/**
 * @swagger
 * /user/resetar-senha:
 *   post:
 *     summary: Reseta a senha do usuário utilizando o token de recuperação recebido por e-mail
 *     tags: [Usuários]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - token
 *               - novaSenha
 *             properties:
 *               token:
 *                 type: string
 *                 example: token_recebido_por_email
 *               novaSenha:
 *                 type: string
 *                 example: novaSenhaTe$te1
 *     responses:
 *       200:
 *         description: Senha redefinida com sucesso
 *       400:
 *         description: Token inválido ou expirado
 */
userRoutes.post('/resetar-senha', validarSchema(resetPasswordSchema), usuario.resetarSenha);

/**
 * @swagger
 * /user/{email}:
 *   get:
 *     summary: Obtém os detalhes de um usuário cadastrado
 *     tags: [Usuários]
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
 *         description: Detalhes do usuário obtidos com sucesso
 *       401:
 *         description: Não autenticado
 *       403:
 *         description: Acesso negado (não é o próprio usuário nem admin)
 *       404:
 *         description: Usuário não encontrado
 */
userRoutes.get('/:email', autenticacaoUsuario, verificarPropriedade, usuario.buscar);

/**
 * @swagger
 * /user/{email}:
 *   delete:
 *     summary: Deleta a conta de um usuário do sistema
 *     tags: [Usuários]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: email
 *         required: true
 *         schema:
 *           type: string
 *         description: E-mail do usuário a deletar
 *     responses:
 *       202:
 *         description: Usuário deletado com sucesso
 *       401:
 *         description: Não autenticado
 *       403:
 *         description: Acesso negado (não é o próprio usuário nem admin)
 */
userRoutes.delete('/:email', autenticacaoUsuario, verificarPropriedade, usuario.deletar);

/**
 * @swagger
 * /user/{email}:
 *   put:
 *     summary: Atualiza os dados cadastrais de um usuário
 *     tags: [Usuários]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: email
 *         required: true
 *         schema:
 *           type: string
 *         description: E-mail do usuário a atualizar
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nome:
 *                 type: string
 *                 example: João Silva Jr
 *               role:
 *                 type: string
 *                 enum: [user, admin]
 *                 description: Apenas admins podem atualizar a role de outros usuários
 *     responses:
 *       200:
 *         description: Usuário atualizado com sucesso
 *       401:
 *         description: Não autenticado
 *       403:
 *         description: Acesso negado (não é o próprio usuário nem admin)
 *       404:
 *         description: Usuário não encontrado
 */
userRoutes.put('/:email', autenticacaoUsuario, verificarPropriedade, usuario.atualizar)



module.exports = userRoutes;

