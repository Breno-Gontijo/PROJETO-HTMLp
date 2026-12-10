const db = require('../db/conexao');

const SELECT_ANOTACAO = `
    SELECT id, data, titulo, conteudo,
           criada_em AS criadaEm, atualizada_em AS atualizadaEm
    FROM anotacoes
`;

// filtros: { data: 'AAAA-MM-DD' } ou { mes: 'AAAA-MM' }
function listar(filtros = {}) {
    if (filtros.data) {
        return db.prepare(`${SELECT_ANOTACAO} WHERE data = ? ORDER BY id`).all(filtros.data);
    }
    if (filtros.mes) {
        return db.prepare(`${SELECT_ANOTACAO} WHERE substr(data, 1, 7) = ? ORDER BY data, id`).all(filtros.mes);
    }
    return db.prepare(`${SELECT_ANOTACAO} ORDER BY data, id`).all();
}

function buscarPorId(id) {
    return db.prepare(`${SELECT_ANOTACAO} WHERE id = ?`).get(id) || null;
}

function criar(dados) {
    const resultado = db.prepare(
        'INSERT INTO anotacoes (data, titulo, conteudo) VALUES (?, ?, ?)'
    ).run(dados.data, dados.titulo.trim(), (dados.conteudo || '').trim());
    return buscarPorId(Number(resultado.lastInsertRowid));
}

function atualizar(id, dados) {
    const atual = buscarPorId(id);
    if (!atual) return null;
    const novo = { ...atual, ...dados };
    db.prepare(`
        UPDATE anotacoes
        SET data = ?, titulo = ?, conteudo = ?, atualizada_em = CURRENT_TIMESTAMP
        WHERE id = ?
    `).run(novo.data, novo.titulo.trim(), (novo.conteudo || '').trim(), id);
    return buscarPorId(id);
}

function excluir(id) {
    const anotacao = buscarPorId(id);
    if (!anotacao) return null;
    db.prepare('DELETE FROM anotacoes WHERE id = ?').run(id);
    return anotacao;
}

module.exports = { listar, buscarPorId, criar, atualizar, excluir };
