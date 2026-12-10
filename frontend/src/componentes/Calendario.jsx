import { memo, useMemo } from 'react';
import Botao from './Botao';
import Icone from './Icone';
import { Link } from '../roteamento/roteador';
import { DIAS_SEMANA_CURTO, MESES, montarISO } from '../utilitarios/datas';

const MAX_VISIVEIS = 3;

// Uma célula do calendário. memo() evita redesenhar os dias que não mudaram.
const DiaCalendario = memo(function DiaCalendario({ numero, data, tarefas, qtdNotas, selecionado, hoje, onSelecionar }) {
    const classes = ['dia', selecionado && 'dia-selecionado', hoje && 'dia-hoje'].filter(Boolean).join(' ');
    const extras = tarefas.length - MAX_VISIVEIS;
    return (
        <div className={classes} onClick={() => onSelecionar(data)}>
            <div className="dia-topo">
                <button type="button" className="dia-numero" aria-pressed={selecionado}
                    aria-label={`Dia ${numero}${tarefas.length ? `, ${tarefas.length} tarefa(s)` : ''}${qtdNotas ? `, ${qtdNotas} anotação(ões)` : ''}`}
                    onClick={e => { e.stopPropagation(); onSelecionar(data); }}>
                    {numero}
                </button>
                {qtdNotas > 0 && (
                    <span className="dia-notas" title={`${qtdNotas} anotação(ões)`}>
                        <Icone nome="nota" tamanho={13} />{qtdNotas}
                    </span>
                )}
            </div>
            {tarefas.slice(0, MAX_VISIVEIS).map(t => (
                <Link key={t.id} para={`/tarefas/${t.id}`} title={`${t.horario} · ${t.titulo}`}
                    className={`chip cat-${t.categoria}${t.concluida ? ' chip-concluida' : ''}`}
                    onClick={e => e.stopPropagation()}>
                    <span className="chip-texto">{t.titulo}</span>
                </Link>
            ))}
            {extras > 0 && <span className="dia-mais">+{extras}</span>}
        </div>
    );
});

export default function Calendario({
    ano, mes, tarefas, anotacoes, diaSelecionado, hoje,
    onSelecionarDia, onMesAnterior, onProximoMes, onIrParaHoje
}) {
    const tarefasPorDia = useMemo(() => {
        const mapa = new Map();
        for (const t of tarefas) mapa.set(t.data, [...(mapa.get(t.data) || []), t]);
        return mapa;
    }, [tarefas]);

    const notasPorDia = useMemo(() => {
        const mapa = new Map();
        for (const n of anotacoes) mapa.set(n.data, (mapa.get(n.data) || 0) + 1);
        return mapa;
    }, [anotacoes]);

    const primeiroDia = new Date(ano, mes, 1).getDay();
    const totalDias = new Date(ano, mes + 1, 0).getDate();
    const sobra = (7 - ((primeiroDia + totalDias) % 7)) % 7; // completa a última semana

    return (
        <section className="calendario" aria-label="Calendário mensal">
            <div className="calendario-topo">
                <div className="calendario-navegacao">
                    <Botao variante="neutro" icone="esquerda" onClick={onMesAnterior} aria-label="Mês anterior"><span className="so-leitor">Mês anterior</span></Botao>
                    <h2 aria-live="polite">{MESES[mes]} {ano}</h2>
                    <Botao variante="neutro" icone="direita" onClick={onProximoMes} aria-label="Próximo mês"><span className="so-leitor">Próximo mês</span></Botao>
                </div>
                <Botao variante="neutro" onClick={onIrParaHoje}>Hoje</Botao>
            </div>

            <div className="dias">
                {DIAS_SEMANA_CURTO.map(d => <div key={d} className="dia-semana">{d}</div>)}
                {Array.from({ length: primeiroDia }, (_, i) => <div key={`v${i}`} className="dia dia-vazio" />)}
                {Array.from({ length: totalDias }, (_, i) => {
                    const numero = i + 1;
                    const data = montarISO(ano, mes, numero);
                    return (
                        <DiaCalendario key={data} numero={numero} data={data}
                            tarefas={tarefasPorDia.get(data) || SEM_TAREFAS}
                            qtdNotas={notasPorDia.get(data) || 0}
                            selecionado={data === diaSelecionado} hoje={data === hoje}
                            onSelecionar={onSelecionarDia} />
                    );
                })}
                {Array.from({ length: sobra }, (_, i) => <div key={`f${i}`} className="dia dia-vazio" />)}
            </div>
        </section>
    );
}

const SEM_TAREFAS = [];
