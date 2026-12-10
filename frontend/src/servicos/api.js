// Camada de acesso à API REST do AgendaFácil. Nenhum componente chama fetch()
// diretamente: tudo passa por aqui, o que concentra o tratamento de erros.
async function requisitar(url, opcoes = {}) {
    let resposta;
    try {
        resposta = await fetch(url, {
            ...opcoes,
            headers: { 'Content-Type': 'application/json', ...(opcoes.headers || {}) }
        });
    } catch {
        throw new Error('Não foi possível conectar ao servidor. Verifique se ele está em execução.');
    }

    let resultado;
    try {
        resultado = await resposta.json();
    } catch {
        throw new Error('O servidor retornou uma resposta inválida.');
    }

    if (!resposta.ok) {
        const mensagem = resultado?.erro?.mensagem || 'Não foi possível concluir a operação.';
        const detalhes = resultado?.erro?.detalhes || [];
        throw new Error(detalhes.length ? `${mensagem} ${detalhes.join(' ')}` : mensagem);
    }
    return resultado.dados;
}

// Cliente CRUD genérico: o mesmo código atende tarefas e anotações.
function criarCliente(base) {
    return {
        listar: () => requisitar(base),
        buscar: id => requisitar(`${base}/${id}`),
        criar: dados => requisitar(base, { method: 'POST', body: JSON.stringify(dados) }),
        atualizar: (id, parte) => requisitar(`${base}/${id}`, { method: 'PATCH', body: JSON.stringify(parte) }),
        substituir: (id, dados) => requisitar(`${base}/${id}`, { method: 'PUT', body: JSON.stringify(dados) }),
        excluir: id => requisitar(`${base}/${id}`, { method: 'DELETE' })
    };
}

export const tarefasApi = criarCliente('/api/tarefas');
export const anotacoesApi = criarCliente('/api/anotacoes');
export const categoriasApi = { listar: () => requisitar('/api/categorias') };
