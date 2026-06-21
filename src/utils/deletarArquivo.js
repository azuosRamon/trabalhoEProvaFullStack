const fs = require('fs/promises');
const path = require('path');
const { de } = require('zod/locales');

const deletarArquivo = async (caminhoRelativo) =>{
    if(!caminhoRelativo) return;

    try {
        const caminhoAbsoluto = path.resolve(__dirname, '../../', caminhoRelativo);

        await fs.access(caminhoAbsoluto);

        await fs.unlink(caminhoAbsoluto);
        console.log(`[File System] Arquivo removido com sucesso: ${caminhoRelativo}`);
    } catch(error){
        if(error.code =! 'ENOENT'){
            console.error(`[FILE SYSTEM] Erro ao deletar o arquivo ${caminhoRelativo}:`, error.message);
        }
    }
};

module.exports = deletarArquivo;