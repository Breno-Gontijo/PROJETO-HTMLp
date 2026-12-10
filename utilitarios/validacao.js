function validarTarefa(dados, parcial = false) {
    const erros = [];
    const campos = ['titulo', 'descricao', 'data', 'horario', 'categoria'];

    if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
        return ['Envie um objeto JSON com os dados da tarefa.'];
    }

    if (!parcial) {
        for (const campo of ['titulo', 'data', 'horario', 'categoria']) {
            if (dados[campo] === undefined || dados[campo] === null || dados[campo] === '') {
                erros.push(`O campo ${campo} é obrigatório.`);
            }
        }
    }

    if (dados.titulo !== undefined && (typeof dados.titulo !== 'string' || !dados.titulo.trim())) {
        erros.push('O título deve ser um texto e não pode ficar vazio.');
    }
    if (typeof dados.titulo === 'string' && dados.titulo.trim().length > 100) {
        erros.push('O título deve ter no máximo 100 caracteres.');
    }
    if (dados.descricao !== undefined && typeof dados.descricao !== 'string') {
        erros.push('A descrição deve ser um texto.');
    }
    if (typeof dados.descricao === 'string' && dados.descricao.length > 500) {
        erros.push('A descrição deve ter no máximo 500 caracteres.');
    }
    if (dados.data !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(dados.data)) {
        erros.push('A data deve estar no formato AAAA-MM-DD.');
    } else if (dados.data !== undefined) {
        const data = new Date(`${dados.data}T00:00:00`);
        if (Number.isNaN(data.getTime()) || data.toISOString().slice(0, 10) !== dados.data) {
            erros.push('Informe uma data válida.');
        }
    }
    if (dados.horario !== undefined && !/^([01]\d|2[0-3]):[0-5]\d$/.test(dados.horario)) {
        erros.push('O horário deve estar no formato HH:MM.');
    }
    if (dados.categoria !== undefined && !['estudos', 'trabalho', 'pessoal'].includes(dados.categoria)) {
        erros.push('A categoria deve ser estudos, trabalho ou pessoal.');
    }
    if (dados.concluida !== undefined && typeof dados.concluida !== 'boolean') {
        erros.push('O campo concluida deve ser verdadeiro ou falso.');
    }

    for (const campo of Object.keys(dados)) {
        if (![...campos, 'concluida'].includes(campo)) {
            erros.push(`O campo ${campo} não é permitido.`);
        }
    }
    return erros;
}

function dataValida(valor) {
    if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
    const data = new Date(`${valor}T00:00:00`);
    return !Number.isNaN(data.getTime()) && data.toISOString().slice(0, 10) === valor;
}

function validarAnotacao(dados, parcial = false) {
    const erros = [];
    const campos = ['data', 'titulo', 'conteudo'];

    if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
        return ['Envie um objeto JSON com os dados da anotação.'];
    }

    if (!parcial) {
        for (const campo of ['data', 'titulo']) {
            if (dados[campo] === undefined || dados[campo] === null || dados[campo] === '') {
                erros.push(`O campo ${campo} é obrigatório.`);
            }
        }
    }

    if (dados.data !== undefined && !dataValida(dados.data)) {
        erros.push('Informe uma data válida no formato AAAA-MM-DD.');
    }
    if (dados.titulo !== undefined && (typeof dados.titulo !== 'string' || !dados.titulo.trim())) {
        erros.push('O título deve ser um texto e não pode ficar vazio.');
    }
    if (typeof dados.titulo === 'string' && dados.titulo.trim().length > 100) {
        erros.push('O título deve ter no máximo 100 caracteres.');
    }
    if (dados.conteudo !== undefined && typeof dados.conteudo !== 'string') {
        erros.push('O conteúdo deve ser um texto.');
    }
    if (typeof dados.conteudo === 'string' && dados.conteudo.length > 5000) {
        erros.push('O conteúdo deve ter no máximo 5000 caracteres.');
    }

    for (const campo of Object.keys(dados)) {
        if (!campos.includes(campo)) {
            erros.push(`O campo ${campo} não é permitido.`);
        }
    }
    return erros;
}

module.exports = { validarTarefa, validarAnotacao, dataValida };
