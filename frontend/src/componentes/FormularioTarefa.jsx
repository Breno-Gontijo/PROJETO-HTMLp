import { useState } from 'react';
import Alerta from './Alerta';
import Botao from './Botao';
import Campo from './Campo';
import { NOMES_CATEGORIA } from './SeloCategoria';
import { dataValida } from '../utilitarios/datas';

function validar(v) {
    const erros = {};
    if (!v.titulo.trim()) erros.titulo = 'Informe o título.';
    else if (v.titulo.trim().length > 100) erros.titulo = 'O título deve ter no máximo 100 caracteres.';
    if (v.descricao.length > 500) erros.descricao = 'A descrição deve ter no máximo 500 caracteres.';
    if (!v.data) erros.data = 'Informe a data.';
    else if (!dataValida(v.data)) erros.data = 'Informe uma data válida.';
    if (!v.horario) erros.horario = 'Informe o horário.';
    if (!v.categoria) erros.categoria = 'Escolha uma categoria.';
    return erros;
}

// Formulário controlado, reutilizado para CRIAR e para EDITAR tarefas.
// O pai decide o que fazer com os dados (onSalvar) e o formulário cuida de
// validação, estado de envio e exibição de erros.
export default function FormularioTarefa({ inicial, categorias, rotuloEnviar, onSalvar, onCancelar }) {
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
                titulo: valores.titulo.trim(),
                descricao: valores.descricao.trim(),
                data: valores.data,
                horario: valores.horario,
                categoria: valores.categoria
            });
        } catch (e) {
            setErroGeral(e.message);
            setEnviando(false);
        }
    }

    const opcoes = categorias.length ? categorias.map(c => c.nome) : Object.keys(NOMES_CATEGORIA);

    return (
        <form onSubmit={enviar} noValidate>
            <Campo rotulo="Título" erro={erros.titulo}>
                <input type="text" value={valores.titulo} onChange={alterar('titulo')}
                    placeholder="Ex.: Prova de Cálculo" maxLength={120} autoFocus />
            </Campo>

            <Campo rotulo="Descrição" erro={erros.descricao}
                ajuda={`${valores.descricao.length}/500 caracteres`}>
                <textarea value={valores.descricao} onChange={alterar('descricao')}
                    placeholder="Detalhes da tarefa (opcional)" rows={4} />
            </Campo>

            <div className="campos-linha">
                <Campo rotulo="Data" erro={erros.data}>
                    <input type="date" value={valores.data} onChange={alterar('data')} />
                </Campo>
                <Campo rotulo="Horário" erro={erros.horario}>
                    <input type="time" value={valores.horario} onChange={alterar('horario')} />
                </Campo>
            </div>

            <Campo rotulo="Categoria" erro={erros.categoria}>
                <select value={valores.categoria} onChange={alterar('categoria')}>
                    <option value="">Selecione</option>
                    {opcoes.map(nome => (
                        <option key={nome} value={nome}>{NOMES_CATEGORIA[nome] || nome}</option>
                    ))}
                </select>
            </Campo>

            {erroGeral && <Alerta tipo="erro">{erroGeral}</Alerta>}

            <div className="botoes">
                <Botao variante="neutro" onClick={onCancelar} disabled={enviando}>Cancelar</Botao>
                <Botao type="submit" carregando={enviando} textoCarregando="Salvando...">{rotuloEnviar}</Botao>
            </div>
        </form>
    );
}
