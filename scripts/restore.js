const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const prisma = require('../src/prisma');
const Jogo = require('../src/models/jogo.model');
const Marca = require('../src/models/marca.model');
const Veiculo = require('../src/models/veiculos.model');

const BACKUP_DIR = path.join(__dirname, '../database_backup');

async function importarDados() {
    console.log("Iniciando restauração do banco de dados...");

    if (!fs.existsSync(BACKUP_DIR)) {
        console.error(`Erro: A pasta de backup '${BACKUP_DIR}' não existe. Faça um backup primeiro!`);
        process.exit(1);
    }

    try {
        // Verificar se já existem dados no banco relacional para evitar sobreposição
        const force = process.argv.includes('--force');
        let totalUsuarios = 0;
        try {
            totalUsuarios = await prisma.user.count();
        } catch (err) {
            console.log("Aviso: Não foi possível verificar dados existentes. Continuando...");
        }

        if (totalUsuarios > 0 && !force) {
            console.log("Banco de dados já possui dados cadastrados. Pulando restauração automática.");
            return;
        }

        // --- 1. Conectar ao MongoDB ---
        console.log("Conectando ao MongoDB...");
        const mongoUrl = process.env.MONGO_URL || 'mongodb://localhost:27017/api_jogos';
        await mongoose.connect(mongoUrl);
        console.log("Conectado ao MongoDB!");

        // --- 2. Limpar os Bancos de Dados ---
        console.log("Limpando dados existentes nos bancos de dados...");
        
        // Limpar Mongo
        await Jogo.deleteMany({});
        await Marca.deleteMany({});
        await Veiculo.deleteMany({});
        console.log("> MongoDB limpo.");

        // Limpar Postgres (Ordem importa devido às chaves estrangeiras)
        await prisma.jogo.deleteMany({});
        await prisma.user.deleteMany({});
        console.log("> PostgreSQL limpo.");

        // --- 3. Restaurar PostgreSQL (Prisma) ---
        console.log("\nRestaurando dados no PostgreSQL...");

        const pathUsuarios = path.join(BACKUP_DIR, 'usuarios.json');
        if (fs.existsSync(pathUsuarios)) {
            const usuarios = JSON.parse(fs.readFileSync(pathUsuarios, 'utf-8'));
            console.log(`> Inserindo ${usuarios.length} usuários no Postgres...`);
            for (const user of usuarios) {
                // Converte strings de datas de volta para objetos Date
                user.criadoEm = new Date(user.criadoEm);
                user.atualizadoEm = new Date(user.atualizadoEm);
                if (user.passwordResetExpires) user.passwordResetExpires = new Date(user.passwordResetExpires);
                
                await prisma.user.create({ data: user });
            }
        }

        const pathJogosPrisma = path.join(BACKUP_DIR, 'jogos_prisma.json');
        if (fs.existsSync(pathJogosPrisma)) {
            const jogosPrisma = JSON.parse(fs.readFileSync(pathJogosPrisma, 'utf-8'));
            console.log(`> Inserindo ${jogosPrisma.length} jogos no Postgres...`);
            for (const jogo of jogosPrisma) {
                jogo.criadoEm = new Date(jogo.criadoEm);
                jogo.atualizadoEm = new Date(jogo.atualizadoEm);
                await prisma.jogo.create({ data: jogo });
            }
        }

        // --- 4. Restaurar MongoDB (Mongoose) ---
        console.log("\nRestaurando dados no MongoDB...");

        const pathJogosMongo = path.join(BACKUP_DIR, 'jogos_mongo.json');
        if (fs.existsSync(pathJogosMongo) && fs.readFileSync(pathJogosMongo, 'utf-8').trim() !== '[]') {
            const jogosMongo = JSON.parse(fs.readFileSync(pathJogosMongo, 'utf-8'));
            console.log(`> Inserindo ${jogosMongo.length} jogos no MongoDB...`);
            await Jogo.insertMany(jogosMongo);
        }

        const pathMarcas = path.join(BACKUP_DIR, 'marcas_mongo.json');
        if (fs.existsSync(pathMarcas) && fs.readFileSync(pathMarcas, 'utf-8').trim() !== '[]') {
            const marcas = JSON.parse(fs.readFileSync(pathMarcas, 'utf-8'));
            console.log(`> Inserindo ${marcas.length} marcas no MongoDB...`);
            await Marca.insertMany(marcas);
        }

        const pathVeiculos = path.join(BACKUP_DIR, 'veiculos_mongo.json');
        if (fs.existsSync(pathVeiculos) && fs.readFileSync(pathVeiculos, 'utf-8').trim() !== '[]') {
            const veiculos = JSON.parse(fs.readFileSync(pathVeiculos, 'utf-8'));
            console.log(`> Inserindo ${veiculos.length} veículos no MongoDB...`);
            await Veiculo.insertMany(veiculos);
        }

        console.log("\nRestauração do banco de dados concluída com sucesso!");
    } catch (error) {
        console.error("Erro durante a restauração:", error);
    } finally {
        await mongoose.disconnect();
        await prisma.$disconnect();
        console.log("Conexões encerradas.");
    }
}

importarDados();
