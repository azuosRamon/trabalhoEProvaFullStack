const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const prisma = require('../src/prisma');
const Jogo = require('../src/models/jogo.model');
const Marca = require('../src/models/marca.model');
const Veiculo = require('../src/models/veiculos.model');

const BACKUP_DIR = path.join(__dirname, '../database_backup');

async function exportarDados() {
    console.log("Iniciando exportação do banco de dados...");
    
    // Garantir que a pasta de backup existe
    if (!fs.existsSync(BACKUP_DIR)) {
        fs.mkdirSync(BACKUP_DIR, { recursive: true });
        console.log(`Pasta criada: ${BACKUP_DIR}`);
    }

    try {
        // --- 1. Exportar PostgreSQL (Prisma) ---
        console.log("Exportando tabelas do PostgreSQL...");
        
        const usuarios = await prisma.user.findMany();
        console.log(`> Encontrados ${usuarios.length} usuários.`);
        fs.writeFileSync(
            path.join(BACKUP_DIR, 'usuarios.json'), 
            JSON.stringify(usuarios, null, 2), 
            'utf-8'
        );

        // Caso exista algum jogo salvo no Prisma relacional
        const jogosPrisma = await prisma.jogo.findMany();
        console.log(`> Encontrados ${jogosPrisma.length} jogos no Prisma.`);
        fs.writeFileSync(
            path.join(BACKUP_DIR, 'jogos_prisma.json'), 
            JSON.stringify(jogosPrisma, null, 2), 
            'utf-8'
        );

        // --- 2. Exportar MongoDB (Mongoose) ---
        console.log("Conectando ao MongoDB...");
        const mongoUrl = process.env.MONGO_URL || 'mongodb://localhost:27017/api_jogos';
        await mongoose.connect(mongoUrl);
        console.log("Conectado ao MongoDB!");

        console.log("Exportando coleções do MongoDB...");

        const jogosMongo = await Jogo.find({});
        console.log(`> Encontrados ${jogosMongo.length} jogos no MongoDB.`);
        fs.writeFileSync(
            path.join(BACKUP_DIR, 'jogos_mongo.json'), 
            JSON.stringify(jogosMongo, null, 2), 
            'utf-8'
        );

        const marcas = await Marca.find({});
        console.log(`> Encontradas ${marcas.length} marcas no MongoDB.`);
        fs.writeFileSync(
            path.join(BACKUP_DIR, 'marcas_mongo.json'), 
            JSON.stringify(marcas, null, 2), 
            'utf-8'
        );

        const veiculos = await Veiculo.find({});
        console.log(`> Encontrados ${veiculos.length} veículos no MongoDB.`);
        fs.writeFileSync(
            path.join(BACKUP_DIR, 'veiculos_mongo.json'), 
            JSON.stringify(veiculos, null, 2), 
            'utf-8'
        );

        console.log("\nExportação concluída com sucesso! Os arquivos de backup estão salvos na pasta ./database_backup");
    } catch (error) {
        console.error("Erro durante o backup:", error);
    } finally {
        // Desconectar do Mongoose e Prisma
        await mongoose.disconnect();
        await prisma.$disconnect();
        console.log("Conexões encerradas.");
    }
}

exportarDados();
