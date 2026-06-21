const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '2525', 10),
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

/**
 * Função utilitaria para enviar emails formatados em html
 *  @param {object} opcoes - Objeto contendo {to, subject, html}
 */

const enviarEmail = async({to, subject, html})=>{
      if (process.env.NODE_ENV === 'test'){
        console.log(`[SMTP MOCK] E-mail simulado com sucesso para: ${to}`);
        return {messageId: 'mock-message-id-12345'};
    }
    try {
        const info = await transporter.sendMail({
            from: process.env.SMTP_FROM,
            to,
            subject,
            html
        });
        console.log(`[SMTP] E-mail enviado com sucesso! Message Id: ${info.mensageId}`);
        return info;
    } catch(error){
        console.error('[SMTP] Erro ao enviar e-mail: ', error.message);
        throw error; //repassa o erro para o bullMq registrar a falha no job
    }
};

module.exports = {enviarEmail};