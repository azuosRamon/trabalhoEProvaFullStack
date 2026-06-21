const redisClient = require('../config/redis');

class RedisCache{
    async buscarCache(cacheKey){        
                try {
                    const cachedData = await redisClient.get(cacheKey);
                    if(cachedData){
                        console.log('[REDIS CACHE] Servindo lista do cache');
                        return JSON.parse(cachedData);
                    }
               } catch(err){
                    console.error('[Redis Cache] Falha ao ler cache:', err.message);
               }
    }
    async salvarCache(cacheKey, resposta){
         try {
            await redisClient.set(cacheKey, JSON.stringify(resposta),{
                EX: 300 // tempo de expiracao em segundos
            })
            console.log('Lista salva no cache')
        } catch (err){
            console.error('Falha ao salvar cache: ', err.message);
        }
    }
    async invalidarCache(cacheKey){
        try{
            // Busca no Redis todas as chaves dinâmicas que começam com o prefixo
            const keys = await redisClient.keys(`${cacheKey}*`);
            if (keys && keys.length > 0) {
                await redisClient.del(keys);
                console.log(`[REDIS CACHE] Cache invalidado para as chaves matching ${cacheKey}*:`, keys);
            } else {
                await redisClient.del(cacheKey);
                console.log('[REDIS CACHE] Cache limpo para a chave exata: ', cacheKey);
            }
        } catch(err){
            console.error('Falha ao invalidar cache do redis: ', err.message);
        }
    }
}

module.exports = new RedisCache();