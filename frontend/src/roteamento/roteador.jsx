import { useEffect, useState } from 'react';

// Roteador mínimo baseado no "#" da URL (ex.: index.html#/anotacoes).
// Usar o hash dispensa configuração no servidor e permite favoritar telas.
function lerHash() {
    const bruto = window.location.hash.replace(/^#/, '') || '/';
    const [caminho, consulta = ''] = bruto.split('?');
    return { caminho: caminho || '/', params: new URLSearchParams(consulta) };
}

export function useRota() {
    const [rota, setRota] = useState(lerHash);
    useEffect(() => {
        const atualizar = () => setRota(lerHash());
        window.addEventListener('hashchange', atualizar);
        return () => window.removeEventListener('hashchange', atualizar);
    }, []);
    return rota;
}

export function navegar(destino, { substituir = false } = {}) {
    if (substituir) window.location.replace(`#${destino}`);
    else window.location.hash = destino;
}

export function Link({ para, children, ...resto }) {
    return <a href={`#${para}`} {...resto}>{children}</a>;
}

// Procura a primeira rota cujo padrão (ex.: "/tarefas/:id/editar") combina com o caminho.
export function resolver(caminho, tabela) {
    for (const [padrao, Componente] of tabela) {
        const nomes = [];
        const regex = new RegExp('^' + padrao.replace(/:([a-z]+)/g, (_, nome) => {
            nomes.push(nome);
            return '([^/]+)';
        }) + '/?$');
        const encontrado = caminho.match(regex);
        if (encontrado) {
            const params = Object.fromEntries(nomes.map((nome, i) => [nome, decodeURIComponent(encontrado[i + 1])]));
            return { Componente, params };
        }
    }
    return null;
}
