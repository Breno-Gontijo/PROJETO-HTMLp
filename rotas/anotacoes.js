const { responder, erro } = require('../utilitarios/respostas');
const { validarAnotacao, dataValida } = require('../utilitarios/validacao');
const { lerCorpo } = require('../utilitarios/corpo');
const repositorio = require('../repositories/anotacaoRepository');

async function tratarRotasAnotacoes(req, res, url) {
    const caminho = url.pathname.replace(/\/$/, '');

    if (caminho === '/api/anotacoes') {
        if (req.method === 'GET') {
            const data = url.searchParams.get('data');
            const mes = url.searchParams.get('mes');
            if (data && !dataValida(data)) return erro(res, 400, 'O filtro data deve estar no formato AAAA-MM-DD.');
            if (mes && !/^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) return erro(res, 400, 'O filtro mes deve estar no formato AAAA-MM.');
            return responder(res, 200, {
                sucesso: true,
                dados: repositorio.listar({ data: data || undefined, mes: mes || undefined })
            });
        }
        if (req.method === 'POST') {
            let corpo;
            try { corpo = await lerCorpo(req); }
            catch (e) { return erro(res, 400, e.message); }
            const problemas = validarAnotacao(corpo);
            if (problemas.length) return erro(res, 400, 'Não foi possível cadastrar a anotação.', problemas);
            return responder(res, 201, {
                sucesso: true,
                mensagem: 'Anotação cadastrada com sucesso.',
                dados: repositorio.criar(corpo)
            });
        }
        res.setHeader('Allow', 'GET, POST');
        return erro(res, 405, 'Método não permitido para este recurso.');
    }

    const correspondencia = caminho.match(/^\/api\/anotacoes\/(\d+)$/);
    if (!correspondencia) return erro(res, 404, 'Rota da API não encontrada.');

    const id = Number(correspondencia[1]);
    if (!Number.isSafeInteger(id) || id < 1) return erro(res, 400, 'Identificador inválido.');

    if (req.method === 'GET') {
        const anotacao = repositorio.buscarPorId(id);
        if (!anotacao) return erro(res, 404, 'Anotação não encontrada.');
        return responder(res, 200, { sucesso: true, dados: anotacao });
    }

    if (req.method === 'PUT' || req.method === 'PATCH') {
        if (!repositorio.buscarPorId(id)) return erro(res, 404, 'Anotação não encontrada.');
        let corpo;
        try { corpo = await lerCorpo(req); }
        catch (e) { return erro(res, 400, e.message); }
        const parcial = req.method === 'PATCH';
        const problemas = validarAnotacao(corpo, parcial);
        if (problemas.length) return erro(res, 400, 'Não foi possível alterar a anotação.', problemas);
        return responder(res, 200, {
            sucesso: true,
            mensagem: 'Anotação alterada com sucesso.',
            dados: repositorio.atualizar(id, corpo)
        });
    }

    if (req.method === 'DELETE') {
        const removida = repositorio.excluir(id);
        if (!removida) return erro(res, 404, 'Anotação não encontrada.');
        return responder(res, 200, { sucesso: true, mensagem: 'Anotação excluída com sucesso.', dados: removida });
    }

    res.setHeader('Allow', 'GET, PUT, PATCH, DELETE');
    return erro(res, 405, 'Método não permitido para este recurso.');
}

module.exports = { tratarRotasAnotacoes };
