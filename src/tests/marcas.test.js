const request = require('supertest');
const app = require('../app');
const prisma = require('../prisma');
const redisClient = require('../config/redis');
const Marca = require('../models/marca.model');
const mongoose = require('mongoose');

describe("Fluxo de Marcas (Brands)", () => {
    let tokenDono;
    let tokenExtra;
    let emailDono = "dono_marca@email.com";
    let emailExtra = "extra_marca@email.com";
    let marcaId;

    beforeAll(async () => {
        await prisma.user.deleteMany();
        await Marca.deleteMany();

        // Cadastrar e logar o usuário dono da marca
        const resCadastroDono = await request(app)
            .post('/user/cadastro')
            .send({
                nome: "Usuario Dono",
                email: emailDono,
                password: "SenhaDono1$"
            });

        const resLoginDono = await request(app)
            .post('/user/login')
            .send({
                email: emailDono,
                password: "SenhaDono1$"
            });

        tokenDono = resLoginDono.body.acessToken;

        // Cadastrar e logar o usuário extra (não-dono)
        await request(app)
            .post('/user/cadastro')
            .send({
                nome: "Usuario Extra",
                email: emailExtra,
                password: "SenhaExtra1$"
            });

        const resLoginExtra = await request(app)
            .post('/user/login')
            .send({
                email: emailExtra,
                password: "SenhaExtra1$"
            });

        tokenExtra = resLoginExtra.body.acessToken;
    });

    afterAll(async () => {
        await prisma.$disconnect();
        await mongoose.connection.close();
        await redisClient.disconnect();
    });

    it("não deve criar uma marca sem autenticação", async () => {
        const resposta = await request(app)
            .post('/marcas')
            .send({
                nome: "Toyota",
                categoria: "Automobilística",
                anoOrigem: 1937,
                descricao: "Fabricante de automóveis multinacional japonesa"
            });

        expect(resposta.status).toBe(401);
        expect(resposta.body).toHaveProperty('erro', 'token não fornecido!');
    });

    it("não deve criar uma marca com dados inválidos (nome muito curto)", async () => {
        const resposta = await request(app)
            .post('/marcas')
            .set('Authorization', `Bearer ${tokenDono}`)
            .send({
                nome: "T",
                categoria: "Automobilística",
                anoOrigem: 1937,
                descricao: "Fabricante de automóveis"
            });

        expect(resposta.status).toBe(400);
        expect(resposta.body).toHaveProperty('status', 'Erro de validação.');
    });

    it("deve criar uma marca com sucesso", async () => {
        const resposta = await request(app)
            .post('/marcas')
            .set('Authorization', `Bearer ${tokenDono}`)
            .send({
                nome: "Toyota",
                categoria: "Automobilística",
                anoOrigem: 1937,
                descricao: "Fabricante de automóveis multinacional japonesa"
            });

        expect(resposta.status).toBe(201);
        expect(resposta.body).toHaveProperty('messagem', 'Marca adicionado com sucesso!');
        expect(resposta.body.dados).toHaveProperty('_id');
        expect(resposta.body.dados.nome).toBe("Toyota");

        marcaId = resposta.body.dados._id;
    });

    it("deve conseguir listar todas as marcas", async () => {
        const resposta = await request(app)
            .get('/marcas');

        expect(resposta.status).toBe(200);
        expect(resposta.body).toHaveProperty('itens');
        expect(resposta.body.itens).toBeInstanceOf(Array);
        expect(resposta.body.itens.length).toBeGreaterThan(0);
    });

    it("deve conseguir buscar uma marca pelo id", async () => {
        const resposta = await request(app)
            .get(`/marcas/${marcaId}`);

        expect(resposta.status).toBe(200);
        expect(resposta.body.nome).toBe("Toyota");
        expect(resposta.body).toHaveProperty('usuario');
        expect(resposta.body.usuario.email).toBe(emailDono);
    });

    it("deve retornar 404 ao buscar uma marca por id inexistente", async () => {
        const idInexistente = new mongoose.Types.ObjectId();
        const resposta = await request(app)
            .get(`/marcas/${idInexistente}`);

        expect(resposta.status).toBe(404);
        expect(resposta.body).toHaveProperty('mensagem', 'Marca não encontrado');
    });

    it("deve conseguir listar as marcas do próprio usuário logado", async () => {
        const resposta = await request(app)
            .get('/marcas/meus')
            .set('Authorization', `Bearer ${tokenDono}`);

        expect(resposta.status).toBe(200);
        expect(resposta.body).toBeInstanceOf(Array);
        expect(resposta.body[0].nome).toBe("Toyota");
    });

    it("deve conseguir listar as marcas de um usuário pelo email", async () => {
        const resposta = await request(app)
            .get(`/marcas/usuario/${emailDono}`)
            .set('Authorization', `Bearer ${tokenExtra}`);

        expect(resposta.status).toBe(200);
        expect(resposta.body).toBeInstanceOf(Array);
        expect(resposta.body[0].nome).toBe("Toyota");
    });

    it("não deve permitir atualizar uma marca se o usuário não for o dono", async () => {
        const resposta = await request(app)
            .put(`/marcas/${marcaId}`)
            .set('Authorization', `Bearer ${tokenExtra}`)
            .send({
                nome: "Toyota Updated",
                categoria: "Automobilística",
                anoOrigem: 1937,
                descricao: "Descrição nova"
            });

        expect(resposta.status).toBe(403);
        expect(resposta.body).toHaveProperty('mensagem', 'Acesso negado! Você precisa ser dono desse recurso para alterá-lo');
    });

    it("deve permitir atualizar uma marca se o usuário for o dono", async () => {
        const resposta = await request(app)
            .put(`/marcas/${marcaId}`)
            .set('Authorization', `Bearer ${tokenDono}`)
            .send({
                nome: "Toyota Modificada",
                categoria: "Automobilística",
                anoOrigem: 1938,
                descricao: "Nova descrição atualizada"
            });

        expect(resposta.status).toBe(202);
        expect(resposta.body.nome).toBe("Toyota Modificada");
        expect(resposta.body.anoOrigem).toBe(1938);
    });

    it("não deve permitir deletar uma marca se o usuário não for o dono", async () => {
        const resposta = await request(app)
            .delete(`/marcas/${marcaId}`)
            .set('Authorization', `Bearer ${tokenExtra}`);

        expect(resposta.status).toBe(403);
        expect(resposta.body).toHaveProperty('mensagem', 'Acesso negado! Você precisa ser dono desse recurso para alterá-lo');
    });

    it("deve permitir deletar uma marca se o usuário for o dono", async () => {
        const resposta = await request(app)
            .delete(`/marcas/${marcaId}`)
            .set('Authorization', `Bearer ${tokenDono}`);

        expect(resposta.status).toBe(202);
        expect(resposta.body).toHaveProperty('messagem', 'Marca Removido');
    });
});
