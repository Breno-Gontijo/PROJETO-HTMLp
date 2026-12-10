import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';

// Avisos rápidos ("toasts") que qualquer componente pode disparar, por exemplo
// "Tarefa excluída com sucesso." depois de uma operação de CRUD.
const ContextoAvisos = createContext(null);

export function AvisosProvider({ children }) {
    const [avisos, setAvisos] = useState([]);
    const proximoId = useRef(1);

    const remover = useCallback(id => {
        setAvisos(lista => lista.filter(a => a.id !== id));
    }, []);

    const mostrar = useCallback((tipo, texto) => {
        const id = proximoId.current++;
        setAvisos(lista => [...lista, { id, tipo, texto }].slice(-3)); // no máximo 3 na tela
        setTimeout(() => remover(id), tipo === 'erro' ? 7000 : 4000);
    }, [remover]);

    const api = useMemo(() => ({
        sucesso: texto => mostrar('sucesso', texto),
        erro: texto => mostrar('erro', texto)
    }), [mostrar]);

    return (
        <ContextoAvisos.Provider value={{ avisos, remover, api }}>
            {children}
        </ContextoAvisos.Provider>
    );
}

export function useAvisos() {
    const contexto = useContext(ContextoAvisos);
    if (!contexto) throw new Error('useAvisos deve ser usado dentro de <AvisosProvider>.');
    return contexto.api;
}

export function useListaAvisos() {
    const contexto = useContext(ContextoAvisos);
    return { avisos: contexto.avisos, remover: contexto.remover };
}
