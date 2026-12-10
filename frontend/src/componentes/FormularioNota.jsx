import { useState } from 'react';
import Alerta from './Alerta';
import Botao from './Botao';
import Campo from './Campo';
import { dataValida } from '../utilitarios/datas';

const LIMITE_CONTEUDO = 5000;

function validar(v) {
    const erros = {};
    if (!v.data) erros.data = 'Escolha o dia da anotação.';
    else if (!dataValida(v.data)) erros.data = 'Informe uma data válida.';
    if (!v.titulo.trim()) erros.titulo = 'Dê um título para a anotação.';
    else if (v.titulo.trim().length > 100) erros.titulo = 'O título deve ter no máximo 100 caracteres.';
    if (v.conteudo.length > LIMITE_CONTEUDO) erros.conteudo = `O texto deve ter no máximo ${LIMITE_CONTEUDO} caracteres.`;
    return erros;
}

// Formulário de anotação, reutilizado para criar (limparAoSalvar) e editar.
export default function FormularioNota({
    inicial, rotuloEnviar, limparAoSalvar = false, focar = false, onSalvar, onCancelar
}) {
    const [valores, setValores] = useState(inicial);
    const [erros, setErros] = useState({});
    const [erroGeral, setErroGeral] = useState('');
    const [enviando, setEnviando] = useState(false);

    const alterar = campo => e => {
        setValores(v => ({ ...v, [campo]: e.target.value }));
        if (erros[campo]) setErros(x => ({ ...x, [campo]: undefined }));
    };

    async function enviar(evento) {
        evento.preventDefault();
        setErroGeral('');
        const encontrados = validar(valores);
        setErros(encontrados);
        if (Object.keys(encontrados).length) return;

        setEnviando(true);
        try {
            await onSalvar({
                data: valores.data,
                titulo: valores.titulo.trim(),
                conteudo: valores.conteudo.trim()
            });
            if (limparAoSalvar) setValores(v => ({ ...v, titulo: '', conteudo: '' }));
        } catch (e) {
            setErroGeral(e.message);
        } finally {
            setEnviando(false);
        }
    }

    return (
        <form onSubmit={enviar} noValidate className="form-nota">
            <div className="campos-linha campos-linha-nota">
                <Campo rotulo="Dia da anotação" erro={erros.data}>
                    <input type="date" value={valores.data} onChange={alterar('data')} />
                </Campo>
                <Campo rotulo="Título" erro={erros.titulo}>
                    <input type="text" value={valores.titulo} onChange={alterar('titulo')}
                        placeholder="Ex.: Lista de afazeres" maxLength={120} autoFocus={focar} />
                </Campo>
            </div>

            <Campo rotulo="Anotação" erro={erros.conteudo}
                ajuda={`${valores.conteudo.length}/${LIMITE_CONTEUDO} caracteres`}>
                <textarea value={valores.conteudo} onChange={alterar('conteudo')} rows={6}
                    placeholder={'Escreva o que quiser lembrar nesse dia.\nUse uma linha para cada item da lista.'} />
            </Campo>

            {erroGeral && <Alerta tipo="erro">{erroGeral}</Alerta>}

            <div className="botoes">
                {onCancelar && <Botao variante="neutro" onClick={onCancelar} disabled={enviando}>Cancelar</Botao>}
                <Botao type="submit" carregando={enviando} textoCarregando="Salvando...">{rotuloEnviar}</Botao>
            </div>
        </form>
    );
}
