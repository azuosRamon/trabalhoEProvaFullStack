const { createClient } = require('redis');
const logger = require('../utils/logger');

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

const redisClient = createClient({
    url: redisUrl
});

redisClient.on('error', (err)=> logger.error(err, 'Erro no cliente do Redis: '));
redisClient.on('connect', ()=>logger.info('Redis conectado com sucesso!'));

//inicializa a conecção assincrona
(async ()=>{
    try {
        await redisClient.connect();
    } catch(error){
        logger.error(error, 'Falha ao conectar ao Redis');
    }
})();

module.exports = redisClient;
