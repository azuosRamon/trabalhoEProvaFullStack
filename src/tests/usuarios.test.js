const request = require('supertest');
const app = require('../app.js');
const prisma = require('../prisma.js');
const redisClient = require('../config/redis.js');
const mongoose = require('mongoose');


describe("fluxo de usuários", ()=>{
    let tokenGlobal;
    beforeAll(async ()=>{
        await prisma.user.deleteMany({});
    });

    afterAll(async ()=>{
        await prisma.$disconnect();
        await mongoose.connection.close();
        await redisClient.disconnect();
    })

    it("Deve barrar o cadastro se os dados violarem as regras do zod", async ()=>{
        const resposta = await request(app)
            .post('/user/cadastro')
            .send({
                "nome": "Jo",
                "email": "joao_gmail.com",
                "password": "senhafraca123"
            })
            expect(resposta.status).toBe(400);
            expect(resposta.body).toHaveProperty('status', 'Erro de validação.');
            expect(resposta.body.erros).toBeInstanceOf(Array);

            const temErroMaiscula = resposta.body.erros.some(err =>
                err.mensagem.includes("maiuscula")
            );
            expect(temErroMaiscula).toBe(true);

            const temErroEspecial = resposta.body.erros.some(err=>
                err.mensagem.includes("caractere especial")
            );
            expect(temErroEspecial).toBe(true);
    });
    it("Deve conseguir criar um usuario", async ()=>{
        const resposta = await request(app)
            .post('/user/cadastro')
            .send({
                "nome": "joao teste",
                "email": "joao@gmail.com",
                "password": "senhaTe$te1"
            });

        expect(resposta.status).toBe(201);
        expect(resposta.body).toHaveProperty('mensagem','Usuário cadastrado com sucesso!')

    });
    it("Não deve conseguir cadastrar email duplicado", async ()=>{
        const resposta = await request(app)
            .post('/user/cadastro')
            .send({
                "nome": "joao teste 2",
                "email": "joao@gmail.com",
                "password": "senhaTe$te1"
            });
            expect(resposta.status).toBe(400);
        })
        it("Deve conseguir fazer o login", async ()=>{
            const resposta = await request(app)
            .post('/user/login')
            .send({
                "email": "joao@gmail.com",
                "password": "senhaTe$te1"
            });
            expect(resposta.status).toBe(200);
            expect(resposta.body).toHaveProperty('acessToken');
        })
        it("Deve conseguir alterar um usuario", async ()=>{
            //logar primeiro para pegar o token
            const logar = await request(app)
                .post('/user/login')
                .send({
                    "email": "joao@gmail.com",
                    "password": "senhaTe$te1"
                });
            const token = logar.body.acessToken
            tokenGlobal = token
            const resposta = await request(app)
                .put('/user/joao@gmail.com')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    'nome': "Joao Silva"
                });

                expect(resposta.status).toBe(200);
                expect(resposta.body).toHaveProperty('message','Usuário atualizado!');
    });
        it("Não deve conseguir alterar um usuario pela ausencia de token", async ()=>{
            const resposta = await request(app)
                .put('/user/joao@gmail.com')
                .send({
                    'nome': "Joao Silva"
                });

                expect(resposta.status).toBe(401);
                expect(resposta.body).toHaveProperty('erro','token não fornecido!');
    });
        it("Deve conseguir deletar um usuario", async ()=>{
            //logar primeiro para pegar o token
            const logar = await request(app)
                .post('/user/login')
                .send({
                    "email": "joao@gmail.com",
                    "password": "senhaTe$te1"
                });
            const token = logar.body.acessToken

            const resposta = await request(app)
                .delete('/user/joao@gmail.com')
                .set('Authorization', `Bearer ${token}`)
                .send({});

                expect(resposta.status).toBe(202);
                expect(resposta.body).toHaveProperty('message','Usuario deletado com sucesso!');
    });
    it("Não deve conseguir deletar um usuario pela ausencia de token", async ()=>{
        const resposta = await request(app)
            .delete('/user/joao@gmail.com')
            .send({});

            expect(resposta.status).toBe(401);
            expect(resposta.body).toHaveProperty('erro','token não fornecido!');
    });
    it("deve conseguir listar os usuarios", async ()=>{
        await request(app)
            .post('/user/cadastro')
            .send({
                "nome": "admin teste",
                "email": "admin@gmail.com",
                "password": "senhaTe$te1"
            });

        await prisma.user.update({
            where: { email: 'admin@gmail.com' },
            data: { role: 'admin' }
        });

        const logar = await request(app)
            .post('/user/login')
            .send({
                "email": "admin@gmail.com",
                "password": "senhaTe$te1"
            });
        const tokenAdmin = logar.body.acessToken;

        const resposta = await request(app)
            .get('/user')
            .set('Authorization', `Bearer ${tokenAdmin}`)
            .send({})
            
            expect(resposta.status).toBe(200);
            expect(resposta.body).toHaveProperty('usuarios');
            expect(resposta.body.usuarios).toBeInstanceOf(Array);
        });
        it("não deve conseguir listar um usuario existente", async ()=>{
            const resposta = await request(app)
            .get('/user/emailnaoexistente@gmailnaoexistente.com')
            .set('Authorization', `Bearer ${tokenGlobal}`)
            .send({})

            expect(resposta.status).toBe(403);
            expect(resposta.body).toHaveProperty('message', "Apenas o proprio usuario ou admin podem alterar!")
    });

})