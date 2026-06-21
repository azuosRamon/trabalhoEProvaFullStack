const mongoose = require('mongoose');
const logger = require('../utils/logger');

const conectarMongoDb = async ()=>{
    try {
        const url = process.env.MONGO_URL || 'mongodb://localhost:27017/api_jogos';
        
        await mongoose.connect(url)

        logger.info("mongodb conectado com sucesso!")
    } catch (error) {
            logger.error(error, "Erro ao conectar MongoDb");
            process.exit(1);
    }
}

module.exports = conectarMongoDb;