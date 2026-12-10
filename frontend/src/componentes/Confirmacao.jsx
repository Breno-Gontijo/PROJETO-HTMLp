import { useEffect, useRef } from 'react';
import Botao from './Botao';

// Janela de confirmação (usa o elemento nativo <dialog>, que já cuida do foco e do Esc).
export default function Confirmacao({
    aberto, titulo, texto, rotuloConfirmar = 'Confirmar', carregando = false,
    onConfirmar, onCancelar
}) {
    const ref = useRef(null);

    useEffect(() => {
        const dialogo = ref.current;
        if (!dialogo) return;
        if (aberto && !dialogo.open) dialogo.showModal();
        if (!aberto && dialogo.open) dialogo.close();
    }, [aberto]);

    return (
        <dialog
            ref={ref}
            className="dialogo"
            onCancel={e => { e.preventDefault(); if (!carregando) onCancelar(); }}
            onClick={e => { if (e.target === ref.current && !carregando) onCancelar(); }}
        >
            <h2>{titulo}</h2>
            <p>{texto}</p>
            <div className="botoes">
                <Botao variante="neutro" onClick={onCancelar} disabled={carregando}>Cancelar</Botao>
                <Botao variante="perigo" onClick={onConfirmar} carregando={carregando} textoCarregando="Excluindo...">
                    {rotuloConfirmar}
                </Botao>
            </div>
        </dialog>
    );
}
