/**
 * Sanitiza a estrutura e os parametos de paginação e ordenação enviados via query params
 * @param {object} query - O objeto req.query da requisição
 * @param {String} campoOrdenacaoPadrao - campo padrao de ordenacao ex criadoEm
 * @returns {object} Paramentros tratados para uso direto no banco de dados
 */

const obterPaginacao = (query, campoOrdenacaoPadrao = 'criadoEm') =>{
    //1.  sanitiza a pagina - garante que o numero seja inteiro e no minimo 1
    const page = Math.max(1, parseInt(query.page,10) ||1);

    //2. sanitiza o limite (minimo de 1 e maximo de 100 para proteger o servidor de sobrecarga)
    const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 10));

    //3. calcula quantos registros pular (skip)
    const skip = (page -1) * limit;

    //4. sanitiza a direção da ordenação (apenas 'asc' ou 'desc')
    const order = query.order?.toLowerCase() === 'desc' ? 'desc' : 'asc';

    //5. define o campo que sera campoOrdenacaoPadrao
    const sort = query.sort || campoOrdenacaoPadrao;

    return { page, limit, skip, sort, order};
}

module.exports = obterPaginacao;
