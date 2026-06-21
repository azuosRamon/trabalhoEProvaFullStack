const request = require('supertest');
const app = require('../app');
const prisma = require('../prisma');
const redisClient = require('../config/redis');
const Jogo = require('../models/jogo.model');
const mongoose = require('mongoose');
const expectCookies = require('supertest/lib/cookies');

describe("Fluxo de jogos", ()=>{
    let token;
    let tokenExtra; // usado para ver se outro usuario consegue alterar
    let usuarioId;
    let jogoId;

    beforeAll(async ()=>{
        await prisma.user.deleteMany();
        await Jogo.deleteMany();

        const cadastroRes = await request(app)
            .post('/user/cadastro')
            .send({
                "nome": "usuarioTeste",
                "email": "teste@email.com",
                "password": "testeSenha1@"
            });
            
            usuarioId = cadastroRes.body.id;
            
        const loginRes = await request(app)
            .post('/user/login')
            .send({
                "email": "teste@email.com",
                "password": "testeSenha1@"
            });

        token = loginRes.body.acessToken;    

        const cadastroResExtra = await request(app)
            .post('/user/cadastro')
            .send({
                "nome": "usuarioExtra",
                "email": "extra@email.com",
                "password": "testeSenha1@"
            });
                        
        const loginResExtra = await request(app)
            .post('/user/login')
            .send({
                "email": "extra@email.com",
                "password": "testeSenha1@"
            });

        tokenExtra = loginResExtra.body.acessToken;    
    });

    afterAll(async ()=>{
        await prisma.$disconnect();
        await mongoose.connection.close();
        await redisClient.disconnect();
    })

    it("não deve criar um jogo sem ser autenticado", async ()=>{
        const resposta = await request(app)
            .post('/jogo')
            .send({
                nome: "GTA",
                genero: "Ação",
                plataforma: "Todas",
                preco: 99.9
            });

        expect(resposta.status).toBe(401);
        expect(resposta.body).toHaveProperty('erro', 'token não fornecido!');
    });
    it("deve criar um jogo", async ()=>{
        const resposta = await request(app)
            .post('/jogo')
            .set('Authorization', `Bearer ${token}`)
            .send({
                nome: "GTA",
                genero: "Ação",
                plataforma: "Todas",
                preco: 99.9
            });

        expect(resposta.status).toBe(201);
        expect(resposta.body).toHaveProperty('messagem', 'Jogo adicionado com sucesso!');
        expect(resposta.body.dados).toHaveProperty('_id');

        jogoId = resposta.body.dados._id;
    });
    it("deve conseguir listar todos os jogos", async ()=>{
        const resposta = await request(app)
        .get('/jogo')
        
        expect(resposta.status).toBe(200);
        expect(resposta.body).toHaveProperty('jogos');
        expect(resposta.body.jogos).toBeInstanceOf(Array);
    });
    it("deve conseguir listar um jogo pelo id", async ()=>{
        const resposta = await request(app)
        .get(`/jogo/${jogoId}`)
        
        expect(resposta.status).toBe(200);
        expect(resposta.body.nome).toBe('GTA');
    });
    it("deve conseguir atualizar um jogo se for o dono", async ()=>{
        const resposta = await request(app)
            .put(`/jogo/${jogoId}`)
            .set('Authorization', `Bearer ${token}`)
            .send({
                nome: "GTA 2",
                genero: "Ação",
                plataforma: "Todas",
                preco: 300
            });
    
        expect(resposta.status).toBe(202);
        expect(resposta.body.nome).toBe('GTA 2');
    
    });
    it("deve conseguir deletar um jogo se for o dono", async ()=>{
        const resposta = await request(app)
            .delete(`/jogo/${jogoId}`)
            .set('Authorization', `Bearer ${token}`)
            
        expect(resposta.status).toBe(202);
        expect(resposta.body).toHaveProperty('messagem', 'Jogo Removido');
    
    });
    it("não deve conseguir deve conseguir atualizar um jogo se não for o dono", async ()=>{
        const resposta = await request(app)
            .put(`/jogo/${jogoId}`)
            .set('Authorization', `Bearer ${token}`)
            .send({
                nome: "GTA 2",
                genero: "Ação",
                plataforma: "Todas",
                preco: 300
            });
    
        expect(resposta.status).toBe(404);
        expect(resposta.body).toHaveProperty('message', 'Jogo não encontrado!');
    
    });
    it("não deve conseguir deletar um jogo se não estiver autenticado", async ()=>{
        const resposta = await request(app)
            .delete(`/jogo/${jogoId}`)
            .set('Authorization', `Bearer ${token}`)
            
        expect(resposta.status).toBe(404);
        expect(resposta.body).toHaveProperty('message', 'Jogo não encontrado!');
    
    });
    it("nao deve conseguir atualizar um jogo se não for o dono", async ()=>{
        const resposta = await request(app)
            .put(`/jogo/${jogoId}`)
            .set('Authorization', `Bearer ${tokenExtra}`)
            .send({
                nome: "GTA 2",
                genero: "Ação",
                plataforma: "Todas",
                preco: 300
            });
    
        expect(resposta.status).toBe(404);
        expect(resposta.body).toHaveProperty('message', 'Jogo não encontrado!');
    
    });
    it("não deve conseguir deletar um jogo se não for o dono", async ()=>{
        const resposta = await request(app)
            .delete(`/jogo/${jogoId}`)
            .set('Authorization', `Bearer ${tokenExtra}`)
            
        expect(resposta.status).toBe(404);
        expect(resposta.body).toHaveProperty('message', 'Jogo não encontrado!');
    
    });
})