import { useCallback, useEffect, useState } from 'react';

// Busca UM registro na API (GET /recurso/:id) e controla carregamento e erro.
// Usado pelas telas de detalhes e de edição, que precisam do dado atualizado do servidor.
export function useItem(api, id) {
    const [estado, setEstado] = useState({ status: 'carregando', item: null, erro: '' });
    const [tentativa, setTentativa] = useState(0);

    useEffect(() => {
        let ativo = true;
        setEstado({ status: 'carregando', item: null, erro: '' });
        api.buscar(id)
            .then(item => ativo && setEstado({ status: 'sucesso', item, erro: '' }))
            .catch(e => ativo && setEstado({ status: 'erro', item: null, erro: e.message }));
        return () => { ativo = false; };
    }, [api, id, tentativa]);

    const recarregar = useCallback(() => setTentativa(n => n + 1), []);
    const definirItem = useCallback(item => setEstado({ status: 'sucesso', item, erro: '' }), []);
    return { ...estado, recarregar, definirItem };
}
