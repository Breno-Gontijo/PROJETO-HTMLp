import { useMemo } from 'react';
import { diaDaSemana, diaMesBR, rotuloRelativo } from '../utilitarios/datas';

function agrupar(notas) {
    const mapa = new Map();
    for (const n of notas) mapa.set(n.data, [...(mapa.get(n.data) || []), n]);
    return [...mapa.entries()].map(([data, itens]) => ({ data, itens }));
}

function Grupo({ grupo, atual, onEscolher }) {
    const relativo = rotuloRelativo(grupo.data);
    const titulos = grupo.itens.slice(0, 2).map(n => n.titulo).join(', ');
    const resto = grupo.itens.length - 2;
    return (
        <li>
            <button type="button" className={`grupo-dia${atual ? ' ativo' : ''}`}
                aria-pressed={atual} onClick={() => onEscolher(grupo.data)}>
                <span className="grupo-dia-topo">
                    <strong>{diaMesBR(grupo.data)}</strong>
                    <span className="meta">{relativo || diaDaSemana(grupo.data)}</span>
                    <span className="contador">{grupo.itens.length}</span>
                </span>
                <span className="grupo-dia-titulos">{titulos}{resto > 0 ? ` e mais ${resto}` : ''}</span>
            </button>
        </li>
    );
}

// Lista lateral com os dias que possuem anotações (e resultado da busca por texto).
export default function ListaDias({ anotacoes, diaAtual, busca, hoje, onEscolher }) {
    const { proximos, anteriores, total } = useMemo(() => {
        const termo = busca.trim().toLowerCase();
        const filtradas = termo
            ? anotacoes.filter(n => `${n.titulo} ${n.conteudo}`.toLowerCase().includes(termo))
            : anotacoes;
        const grupos = agrupar(filtradas);
        return {
            proximos: grupos.filter(g => g.data >= hoje).sort((a, b) => a.data.localeCompare(b.data)),
            anteriores: grupos.filter(g => g.data < hoje).sort((a, b) => b.data.localeCompare(a.data)),
            total: filtradas.length
        };
    }, [anotacoes, busca, hoje]);

    if (total === 0) {
        return <p className="meta">{busca.trim() ? 'Nenhuma anotação encontrada para essa busca.' : 'Você ainda não tem anotações.'}</p>;
    }

    return (
        <div className="lista-dias">
            {proximos.length > 0 && (
                <>
                    <h3>De hoje em diante</h3>
                    <ul>{proximos.map(g => <Grupo key={g.data} grupo={g} atual={g.data === diaAtual} onEscolher={onEscolher} />)}</ul>
                </>
            )}
            {anteriores.length > 0 && (
                <>
                    <h3>Dias anteriores</h3>
                    <ul>{anteriores.map(g => <Grupo key={g.data} grupo={g} atual={g.data === diaAtual} onEscolher={onEscolher} />)}</ul>
                </>
            )}
        </div>
    );
}
