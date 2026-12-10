import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import { anotacoesApi, categoriasApi, tarefasApi } from '../servicos/api';

// ---------------------------------------------------------------------------
// Estado global da aplicação (Context API + useReducer).
//
// Cada "recurso" (tarefas, anotações, categorias) guarda:
//   itens  -> a lista já carregada da API
//   status -> 'ocioso' | 'carregando' | 'sucesso' | 'erro'
//   erro   -> mensagem de erro, quando houver
//
// Depois de cada operação de CRUD bem-sucedida o reducer atualiza a lista em
// memória; como os componentes leem esse estado, a tela é redesenhada sozinha.
// ---------------------------------------------------------------------------
const vazio = () => ({ itens: [], status: 'ocioso', erro: null });

const estadoInicial = {
    tarefas: vazio(),
    anotacoes: vazio(),
    categorias: vazio()
};

const ordenar = {
    tarefas: (a, b) => a.data.localeCompare(b.data) || a.horario.localeCompare(b.horario) || a.id - b.id,
    anotacoes: (a, b) => a.data.localeCompare(b.data) || a.id - b.id,
    categorias: (a, b) => a.id - b.id
};

function reducer(estado, acao) {
    const { recurso } = acao;
    const atual = estado[recurso];
    const ordem = ordenar[recurso];
    const trocar = novo => ({ ...estado, [recurso]: novo });

    switch (acao.tipo) {
        case 'carregando':
            return trocar({ ...atual, status: 'carregando', erro: null });
        case 'carregado':
            return trocar({ itens: [...acao.itens].sort(ordem), status: 'sucesso', erro: null });
        case 'falhou':
            return trocar({ ...atual, status: 'erro', erro: acao.mensagem });
        case 'adicionado':
            return trocar({ ...atual, itens: [...atual.itens, acao.item].sort(ordem) });
        case 'atualizado':
            return trocar({
                ...atual,
                itens: atual.itens.map(i => (i.id === acao.item.id ? acao.item : i)).sort(ordem)
            });
        case 'removido':
            return trocar({ ...atual, itens: atual.itens.filter(i => i.id !== acao.id) });
        default:
            return estado;
    }
}

const ContextoAgenda = createContext(null);

const apis = { tarefas: tarefasApi, anotacoes: anotacoesApi, categorias: categoriasApi };

export function AgendaProvider({ children }) {
    const [estado, dispatch] = useReducer(reducer, estadoInicial);

    // As ações não dependem do estado, então são criadas uma única vez.
    const acoes = useMemo(() => {
        const montar = recurso => {
            const api = apis[recurso];
            return {
                async carregar() {
                    dispatch({ tipo: 'carregando', recurso });
                    try {
                        dispatch({ tipo: 'carregado', recurso, itens: await api.listar() });
                    } catch (e) {
                        dispatch({ tipo: 'falhou', recurso, mensagem: e.message });
                    }
                },
                async criar(dados) {
                    const item = await api.criar(dados);
                    dispatch({ tipo: 'adicionado', recurso, item });
                    return item;
                },
                async atualizar(id, parte) {
                    const item = await api.atualizar(id, parte);
                    dispatch({ tipo: 'atualizado', recurso, item });
                    return item;
                },
                async substituir(id, dados) {
                    const item = await api.substituir(id, dados);
                    dispatch({ tipo: 'atualizado', recurso, item });
                    return item;
                },
                async excluir(id) {
                    const item = await api.excluir(id);
                    dispatch({ tipo: 'removido', recurso, id });
                    return item;
                }
            };
        };
        return { tarefas: montar('tarefas'), anotacoes: montar('anotacoes'), categorias: montar('categorias') };
    }, []);

    useEffect(() => {
        acoes.tarefas.carregar();
        acoes.anotacoes.carregar();
        acoes.categorias.carregar();
    }, [acoes]);

    const valor = useMemo(() => ({ estado, acoes }), [estado, acoes]);
    return <ContextoAgenda.Provider value={valor}>{children}</ContextoAgenda.Provider>;
}

// Hook usado pelas páginas: devolve os dados de um recurso e as operações sobre ele.
export function useRecurso(nome) {
    const contexto = useContext(ContextoAgenda);
    if (!contexto) throw new Error('useRecurso deve ser usado dentro de <AgendaProvider>.');
    const { itens, status, erro } = contexto.estado[nome];
    const acoes = contexto.acoes[nome];
    return { itens, status, erro, ...acoes };
}
