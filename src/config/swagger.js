const swaggerJSDoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

// Configurações básicas da documentação
const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'API FullStack - Jogos, Usuários, Veículos e Marcas',
            version: '1.0.0',
            description: 'Documentação completa da API de Jogos, Usuários, Veículos e Marcas.',
        },
        servers: [
            {
                url: 'http://localhost:3000',
                description: 'Servidor Local',
            },
        ],
        // Configura a autenticação Bearer (JWT) no Swagger UI
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                },
            },
        },
    },
    // Onde o swagger-jsdoc vai ler os comentários para gerar as rotas
    apis: ['./src/routes/*.js'], 
};

const swaggerSpec = swaggerJSDoc(options);

module.exports = { swaggerUi, swaggerSpec };