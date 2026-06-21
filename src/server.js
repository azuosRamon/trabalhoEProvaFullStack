const app = require('./app');
require('./workers/emailWorker');
const logger = require('./utils/logger');
const PORTA = 3000;



app.listen(PORTA, '0.0.0.0', ()=>{
    logger.info(`Servidor rodando com sucesso em http://localhost:${PORTA}`);
});