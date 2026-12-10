// Leitura do corpo JSON das requisições (compartilhada pelas rotas).
function lerCorpo(req) {
    return new Promise((resolve, reject) => {
        let corpo = '';
        req.on('data', parte => {
            corpo += parte;
            if (corpo.length > 100000) reject(new Error('O corpo da requisição é muito grande.'));
        });
        req.on('end', () => {
            if (!corpo) return resolve({});
            try { resolve(JSON.parse(corpo)); }
            catch { reject(new Error('O corpo da requisição precisa conter um JSON válido.')); }
        });
        req.on('error', reject);
    });
}

module.exports = { lerCorpo };
