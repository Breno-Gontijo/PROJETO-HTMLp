import { useState } from 'react';
import Botao from './Botao';
import SeloCategoria from './SeloCategoria';
import EstadoVazio from './EstadoVazio';
import { Link } from '../roteamento/roteador';
import { dataExtenso, rotuloRelativo } from '../utilitarios/datas';

// Resumo do dia selecionado no calendário: tarefas, anotações e atalhos para criar.
export default function PainelDia({ data, tarefas, anotacoes, onAlternarTarefa }) {
    const [pendente, setPendente] = useState(null);
    const relativo = rotuloRelativo(data);

    async function alternar(tarefa) {
        setPendente(tarefa.id);
        try { await onAlternarTarefa(tarefa); }
        finally { setPendente(null); }
    }

    return (
        <aside className="painel-dia" aria-label="Resumo do dia selecionado">
            <header>
                <h2>{dataExtenso(data)}</h2>
                {relativo && <span className="selo selo-neutro">{relativo}</span>}
            </header>

            <h3>Tarefas</h3>
            {tarefas.length === 0 ? (
                <EstadoVazio titulo="Nenhuma tarefa neste dia." />
            ) : (
                <ul className="lista-tarefas">
                    {tarefas.map(t => (
                        <li key={t.id} className={t.concluida ? 'concluida' : ''}>
                            <input type="checkbox" checked={t.concluida} disabled={pendente === t.id}
                                onChange={() => alternar(t)}
                                aria-label={`${t.concluida ? 'Reabrir' : 'Concluir'} a tarefa ${t.titulo}`} />
                            <div className="lista-tarefas-texto">
                                <Link para={`/tarefas/${t.id}`}>{t.titulo}</Link>
                                <span className="meta">{t.horario}</span>
                            </div>
                            <SeloCategoria categoria={t.categoria} />
                        </li>
                    ))}
                </ul>
            )}

            <h3>Anotações</h3>
            {anotacoes.length === 0 ? (
                <EstadoVazio titulo="Nenhuma anotação neste dia." />
            ) : (
                <ul className="lista-notas-resumo">
                    {anotacoes.map(n => (
                        <li key={n.id}>
                            <Link para={`/anotacoes?data=${data}`}>{n.titulo}</Link>
                            {n.conteudo && <p>{n.conteudo}</p>}
                        </li>
                    ))}
                </ul>
            )}

            <div className="botoes botoes-painel">
                <Botao variante="primario" icone="mais" para={`/tarefas/nova?data=${data}`}>Tarefa</Botao>
                <Botao variante="neutro" icone="nota" para={`/anotacoes?data=${data}`}>
                    {anotacoes.length ? 'Abrir anotações' : 'Anotação'}
                </Botao>
            </div>
        </aside>
    );
}
