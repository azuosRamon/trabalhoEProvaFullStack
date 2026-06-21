const { Queue } = require('bullmq');
// aqui ficam os eventos que podem ser chamados
const connectionOptions = {
    host: process.env.REDIS_HOST || 'localhost',
    port: 6379
};

if(process.env.REDIS_URL){
    connectionOptions.host = 'redis';
}

const emailQueue = new Queue('emails', {
    connection: connectionOptions
});

const enviarEmailBoasVindasJob = async (nome, email)=>{
    await emailQueue.add('enviar-boas-vindas', {
        nome, 
        email
    },{
        attempts: 3, // se falhar tenta novamente ate 3 vezes
        backoff: 5000 // espera 5 segundos antes de tentar novamente
    });
    console.log(`[FILA] job de boas vindas para ${email} adicionado com sucesso`);
}

const enviarEmailRecuperacaoJob = async (email, token) => {
    await emailQueue.add('enviar-recuperacao-senha',{
        email,
        token
    }, {
        attempts: 3,
        backoff: 5000
    });
    console.log(`[FILA] job de recuperação de senha para ${email} adicionado!`)
}

module.exports = {enviarEmailBoasVindasJob, enviarEmailRecuperacaoJob};
