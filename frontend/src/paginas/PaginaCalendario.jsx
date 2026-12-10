import { useMemo, useState } from 'react';
import Alerta from '../componentes/Alerta';
import Botao from '../componentes/Botao';
import Calendario from '../componentes/Calendario';
import Carregando from '../componentes/Carregando';
import PainelDia from '../componentes/PainelDia';
import { NOMES_CATEGORIA } from '../componentes/SeloCategoria';
import { useAvisos } from '../estado/AvisosContext';
import { useRecurso } from '../estado/AgendaContext';
import { dataValida, deISO, hojeISO } from '../utilitarios/datas';

export default function PaginaCalendario({ consulta }) {
    const tarefas = useRecurso('tarefas');
    const anotacoes = useRecurso('anotacoes');
    const avisos = useAvisos();
    const hoje = hojeISO();

    const dataInicial = dataValida(consulta.get('data')) ? consulta.get('data') : hoje;
    const [dia, setDia] = useState(dataInicial);
    const [visao, setVisao] = useState(() => {
        const d = deISO(dataInicial);
        return { ano: d.getFullYear(), mes: d.getMonth() };
    });
    const [filtro, setFiltro] = useState('todas');

    const tarefasVisiveis = useMemo(
        () => (filtro === 'todas' ? tarefas.itens : tarefas.itens.filter(t => t.categoria === filtro)),
        [tarefas.itens, filtro]
    );
    const tarefasDoDia = useMemo(() => tarefasVisiveis.filter(t => t.data === dia), [tarefasVisiveis, dia]);
    const anotacoesDoDia = useMemo(() => anotacoes.itens.filter(n => n.data === dia), [anotacoes.itens, dia]);

    function mudarMes(delta) {
        setVisao(({ ano, mes }) => {
            const d = new Date(ano, mes + delta, 1);
            return { ano: d.getFullYear(), mes: d.getMonth() };
        });
    }

    function irParaHoje() {
        const d = new Date();
        setVisao({ ano: d.getFullYear(), mes: d.getMonth() });
        setDia(hoje);
    }

    async function alternarTarefa(tarefa) {
        try {
            await tarefas.atualizar(tarefa.id, { concluida: !tarefa.concluida });
            avisos.sucesso(tarefa.concluida ? 'Tarefa reaberta.' : 'Tarefa concluída.');
        } catch (e) {
            avisos.erro(`Não foi possível atualizar a tarefa. ${e.message}`);
        }
    }

    const primeiraCarga = tarefas.status === 'carregando' || tarefas.status === 'ocioso';

    return (
        <>
            <section className="intro">
                <h1>Meu calendário</h1>
                <p>Organize suas tarefas e compromissos.</p>
            </section>

            <div className="filtros" role="group" aria-label="Filtrar por categoria">
                {['todas', ...Object.keys(NOMES_CATEGORIA)].map(cat => (
                    <button key={cat} type="button" aria-pressed={filtro === cat}
                        className={`filtro${filtro === cat ? ' filtro-ativo' : ''}`}
                        onClick={() => setFiltro(cat)}>
                        {cat !== 'todas' && <span className={`ponto cat-${cat}`} aria-hidden="true" />}
                        {cat === 'todas' ? 'Todas' : NOMES_CATEGORIA[cat]}
                    </button>
                ))}
            </div>

            {anotacoes.status === 'erro' && (
                <Alerta tipo="erro" acao={<Botao variante="neutro" onClick={() => anotacoes.carregar()}>Tentar novamente</Botao>}>
                    Não foi possível carregar as anotações: {anotacoes.erro}
                </Alerta>
            )}

            {primeiraCarga ? (
                <Carregando texto="Carregando tarefas..." />
            ) : tarefas.status === 'erro' ? (
                <Alerta tipo="erro" acao={<Botao onClick={() => tarefas.carregar()}>Tentar novamente</Botao>}>
                    Erro ao carregar as tarefas: {tarefas.erro}
                </Alerta>
            ) : (
                <div className="layout-calendario">
                    <Calendario
                        ano={visao.ano} mes={visao.mes} hoje={hoje}
                        tarefas={tarefasVisiveis} anotacoes={anotacoes.itens}
                        diaSelecionado={dia} onSelecionarDia={setDia}
                        onMesAnterior={() => mudarMes(-1)} onProximoMes={() => mudarMes(1)}
                        onIrParaHoje={irParaHoje}
                    />
                    <PainelDia data={dia} tarefas={tarefasDoDia} anotacoes={anotacoesDoDia}
                        onAlternarTarefa={alternarTarefa} />
                </div>
            )}
        </>
    );
}
