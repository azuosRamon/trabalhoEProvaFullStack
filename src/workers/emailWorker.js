const {Worker} = require('bullmq');
const { enviarEmail } = require('../services/mail.service');

const connectionOptions = {
    host: process.env.REDIS_HOST || 'localhost',
    port: 6379
}

if(process.env.REDIS_URL){
    connectionOptions.host = 'redis';
}

//helper para simular o delay de forma assincrona

const aguardar = (ms) => new Promise(resolve=> setTimeout(resolve, ms));

const emailWorker = new Worker('emails', async(job)=>{
  
    if(job.name === 'enviar-boas-vindas'){
        const {nome, email} = job.data;

        console.log(`[WORKER] Iniciando processamento do email para ${email}`);

        await enviarEmail({
            to: email,
            subject: "Bem-vindo ao sistema!",
            html:
            `    
                <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 8px;">
                    <h2 style="color: #4f46e5;">Olá, ${nome}!</h2>
                    <p>Seu cadastro na nossa plataforma foi realizado com sucesso! 🎉</p>
                    <p>Aproveite nossa loja para gerenciar e catalogar todos os seus jogos favoritos.</p>
                    <br />
                    <p style="color: #666; font-size: 12px;">Equipe Loja de Jogos</p>
                </div>
            `
        });

        //console.log(`[WORKER] Email de boas-vindas enviado com sucesso para ${nome} (${email})`);
    }
    if(job.name === 'enviar-recuperacao-senha'){
        const {email, token} = job.data;
        //console.log(`gerando link de redefinição para${email}`);
        const link = `http://localhost:5173/resetar-senha?token=${token}`;
        console.log(`[Worker] E-mail de recupeação enviado para ${email}`);

        await enviarEmail({
            to: email,
            subject: "Recuperacao de senha",
            html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 8px;">
                    <h2 style="color: #4f46e5;">Recuperação de Senha</h2>
                    <p>Você solicitou a alteração de sua senha de acesso.</p>
                    <p>Para redefinir sua senha, clique no botão abaixo:</p>
                    <a href="${link}" style="display: inline-block; background-color: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold; margin: 15px 0;">Redefinir Senha</a>
                    <p style="font-size: 12px; color: #666;">Se você não solicitou essa redefinição, apenas desconsidere este e-mail.</p>
                    <p style="font-size: 12px; color: #999;">O link acima expira em 1 hora.</p>
                </div>
            `
        });
        //console.log(`[LINK DO EMAIL]: ${link}`);
    }
},{
    connection: connectionOptions
});

emailWorker.on('completed', (job)=>{
    console.log(`[WORKER] Tarefa de ID ${job.id} concluida com sucesso.`);
});

emailWorker.on('failed', (job, err)=>{
    console.log(`[WORKER] falha na tarefa de ID ${job.id}: `, err.message);
});

module.exports = emailWorker;