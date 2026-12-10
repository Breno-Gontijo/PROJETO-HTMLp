import Alerta from '../componentes/Alerta';
import Botao from '../componentes/Botao';
import Carregando from '../componentes/Carregando';
import FormularioTarefa from '../componentes/FormularioTarefa';
import { useAvisos } from '../estado/AvisosContext';
import { useRecurso } from '../estado/AgendaContext';
import { useItem } from '../estado/useItem';
import { navegar } from '../roteamento/roteador';
import { tarefasApi } from '../servicos/api';
import { dataValida, hojeISO } from '../utilitarios/datas';

// Mesma página para "Nova tarefa" (sem :id) e "Editar tarefa" (com :id).
export default function PaginaTarefaForm({ params, consulta }) {
    return params.id
        ? <EditarTarefa id={params.id} />
        : <NovaTarefa dataSugerida={consulta.get('data')} />;
}

function NovaTarefa({ dataSugerida }) {
    const tarefas = useRecurso('tarefas');
    const categorias = useRecurso('categorias');
    const avisos = useAvisos();

    async function salvar(dados) {
        const criada = await tarefas.criar(dados);
        avisos.sucesso('Tarefa cadastrada com sucesso.');
        navegar(`/?data=${criada.data}`);
    }

    return (
        <>
            <section className="intro">
                <h1>Nova tarefa</h1>
                <p>Cadastre uma tarefa ou compromisso.</p>
            </section>
            <section className="cartao formulario">
                <FormularioTarefa
                    inicial={{
                        titulo: '', descricao: '', horario: '09:00', categoria: '',
                        data: dataValida(dataSugerida) ? dataSugerida : hojeISO()
                    }}
                    categorias={categorias.itens}
                    rotuloEnviar="Cadastrar"
                    onSalvar={salvar}
                    onCancelar={() => history.back()}
                />
            </section>
        </>
    );
}

function EditarTarefa({ id }) {
    const { status, item, erro, recarregar } = useItem(tarefasApi, id);
    const tarefas = useRecurso('tarefas');
    const categorias = useRecurso('categorias');
    const avisos = useAvisos();

    async function salvar(dados) {
        await tarefas.substituir(id, dados);
        avisos.sucesso('Tarefa alterada com sucesso.');
        navegar(`/tarefas/${id}`);
    }

    return (
        <>
            <section className="intro">
                <h1>Editar tarefa</h1>
                <p>Altere os dados e salve.</p>
            </section>
            {status === 'carregando' && <Carregando texto="Carregando dados da tarefa..." />}
            {status === 'erro' && (
                <Alerta tipo="erro" acao={
                    <div className="botoes">
                        <Botao variante="neutro" para="/">Voltar ao calendário</Botao>
                        <Botao onClick={recarregar}>Tentar novamente</Botao>
                    </div>
                }>{erro}</Alerta>
            )}
            {status === 'sucesso' && (
                <section className="cartao formulario">
                    <FormularioTarefa
                        inicial={{
                            titulo: item.titulo, descricao: item.descricao, data: item.data,
                            horario: item.horario, categoria: item.categoria
                        }}
                        categorias={categorias.itens}
                        rotuloEnviar="Salvar alterações"
                        onSalvar={salvar}
                        onCancelar={() => navegar(`/tarefas/${id}`)}
                    />
                </section>
            )}
        </>
    );
}
