const request = require('supertest');
const app = require('../app');
const prisma = require('../prisma');
const redisClient = require('../config/redis');
const Veiculo = require('../models/veiculos.model');
const mongoose = require('mongoose');

describe("Fluxo de Veículos (Vehicles)", () => {
    let tokenDono;
    let tokenExtra;
    let emailDono = "dono_veiculo@email.com";
    let emailExtra = "extra_veiculo@email.com";
    let veiculoId;

    beforeAll(async () => {
        await prisma.user.deleteMany();
        await Veiculo.deleteMany();

        // Cadastrar e logar o usuário dono do veículo
        const resCadastroDono = await request(app)
            .post('/user/cadastro')
            .send({
                nome: "Usuario Dono Veiculo",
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
                nome: "Usuario Extra Veiculo",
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

    it("não deve criar um veículo sem autenticação", async () => {
        const resposta = await request(app)
            .post('/veiculos')
            .send({
                modelo: "Corolla",
                categoria: "Carro",
                marca: "Toyota",
                anoFabricado: 2022,
                anoModelo: 2023,
                preco: 120000
            });

        expect(resposta.status).toBe(401);
        expect(resposta.body).toHaveProperty('erro', 'token não fornecido!');
    });

    it("não deve criar um veículo com dados inválidos (modelo muito curto)", async () => {
        const resposta = await request(app)
            .post('/veiculos')
            .set('Authorization', `Bearer ${tokenDono}`)
            .send({
                modelo: "C",
                categoria: "Carro",
                marca: "Toyota",
                anoFabricado: 2022,
                anoModelo: 2023,
                preco: 120000
            });

        expect(resposta.status).toBe(400);
        expect(resposta.body).toHaveProperty('status', 'Erro de validação.');
    });

    it("não deve criar um veículo com categoria inválida", async () => {
        const resposta = await request(app)
            .post('/veiculos')
            .set('Authorization', `Bearer ${tokenDono}`)
            .send({
                modelo: "Corolla",
                categoria: "Aviao",
                marca: "Toyota",
                anoFabricado: 2022,
                anoModelo: 2023,
                preco: 120000
            });

        expect(resposta.status).toBe(400);
        expect(resposta.body).toHaveProperty('status', 'Erro de validação.');
    });

    it("deve criar um veículo com sucesso", async () => {
        const resposta = await request(app)
            .post('/veiculos')
            .set('Authorization', `Bearer ${tokenDono}`)
            .send({
                modelo: "Corolla",
                categoria: "Carro",
                marca: "Toyota",
                anoFabricado: 2022,
                anoModelo: 2023,
                preco: 120000
            });

        expect(resposta.status).toBe(201);
        expect(resposta.body).toHaveProperty('messagem', 'Veiculo adicionado com sucesso!');
        expect(resposta.body.dados).toHaveProperty('_id');
        expect(resposta.body.dados.modelo).toBe("Corolla");

        veiculoId = resposta.body.dados._id;
    });

    it("deve conseguir listar todos os veículos", async () => {
        const resposta = await request(app)
            .get('/veiculos');

        expect(resposta.status).toBe(200);
        expect(resposta.body).toHaveProperty('itens');
        expect(resposta.body.itens).toBeInstanceOf(Array);
        expect(resposta.body.itens.length).toBeGreaterThan(0);
    });

    it("deve conseguir buscar um veículo pelo id", async () => {
        const resposta = await request(app)
            .get(`/veiculos/${veiculoId}`);

        expect(resposta.status).toBe(200);
        expect(resposta.body.modelo).toBe("Corolla");
        expect(resposta.body).toHaveProperty('usuario');
        expect(resposta.body.usuario.email).toBe(emailDono);
    });

    it("deve retornar 404 ao buscar um veículo por id inexistente", async () => {
        const idInexistente = new mongoose.Types.ObjectId();
        const resposta = await request(app)
            .get(`/veiculos/${idInexistente}`);

        expect(resposta.status).toBe(404);
        expect(resposta.body).toHaveProperty('mensagem', 'Veiculo não encontrado');
    });

    it("deve conseguir listar os veículos do próprio usuário logado", async () => {
        const resposta = await request(app)
            .get('/veiculos/meus')
            .set('Authorization', `Bearer ${tokenDono}`);

        expect(resposta.status).toBe(200);
        expect(resposta.body).toBeInstanceOf(Array);
        expect(resposta.body[0].modelo).toBe("Corolla");
    });

    it("deve conseguir listar os veículos de um usuário pelo email", async () => {
        const resposta = await request(app)
            .get(`/veiculos/usuario/${emailDono}`)
            .set('Authorization', `Bearer ${tokenExtra}`);

        expect(resposta.status).toBe(200);
        expect(resposta.body).toBeInstanceOf(Array);
        expect(resposta.body[0].modelo).toBe("Corolla");
    });

    it("não deve permitir atualizar um veículo se o usuário não for o dono", async () => {
        const resposta = await request(app)
            .put(`/veiculos/${veiculoId}`)
            .set('Authorization', `Bearer ${tokenExtra}`)
            .send({
                modelo: "Corolla Modificado",
                categoria: "Carro",
                marca: "Toyota",
                anoFabricado: 2022,
                anoModelo: 2023,
                preco: 130000
            });

        expect(resposta.status).toBe(403);
        expect(resposta.body).toHaveProperty('mensagem', 'Acesso negado! Você precisa ser dono desse recurso para alterá-lo');
    });

    it("deve permitir atualizar um veículo se o usuário for o dono", async () => {
        const resposta = await request(app)
            .put(`/veiculos/${veiculoId}`)
            .set('Authorization', `Bearer ${tokenDono}`)
            .send({
                modelo: "Corolla Modificado",
                categoria: "Carro",
                marca: "Toyota",
                anoFabricado: 2022,
                anoModelo: 2023,
                preco: 130000
            });

        expect(resposta.status).toBe(202);
        expect(resposta.body.modelo).toBe("Corolla Modificado");
        expect(resposta.body.preco).toBe(130000);
    });

    it("não deve permitir deletar um veículo se o usuário não for o dono", async () => {
        const resposta = await request(app)
            .delete(`/veiculos/${veiculoId}`)
            .set('Authorization', `Bearer ${tokenExtra}`);

        expect(resposta.status).toBe(403);
        expect(resposta.body).toHaveProperty('mensagem', 'Acesso negado! Você precisa ser dono desse recurso para alterá-lo');
    });

    it("deve permitir deletar um veículo se o usuário for o dono", async () => {
        const resposta = await request(app)
            .delete(`/veiculos/${veiculoId}`)
            .set('Authorization', `Bearer ${tokenDono}`);

        expect(resposta.status).toBe(202);
        expect(resposta.body).toHaveProperty('messagem', 'Veiculo Removido');
    });
});
