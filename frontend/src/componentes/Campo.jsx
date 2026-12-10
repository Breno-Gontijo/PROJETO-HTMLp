import { cloneElement, useId } from 'react';

// Rótulo + controle + mensagem de erro/ajuda, ligados por acessibilidade
// (htmlFor, aria-invalid, aria-describedby). Recebe o <input>/<select>/<textarea> como filho.
export default function Campo({ rotulo, erro, ajuda, children }) {
    const id = useId();
    const idMensagem = `${id}-msg`;
    const controle = cloneElement(children, {
        id,
        'aria-invalid': erro ? 'true' : undefined,
        'aria-describedby': erro || ajuda ? idMensagem : undefined
    });
    return (
        <div className={`campo${erro ? ' campo-erro' : ''}`}>
            <label htmlFor={id}>{rotulo}</label>
            {controle}
            {(erro || ajuda) && (
                <small id={idMensagem} className={erro ? 'campo-msg-erro' : 'campo-ajuda'}>
                    {erro || ajuda}
                </small>
            )}
        </div>
    );
}
