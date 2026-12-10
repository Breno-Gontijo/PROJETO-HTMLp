import { useState } from 'react';
import Botao from './Botao';
import FormularioNota from './FormularioNota';
import { dataHoraLocal } from '../utilitarios/datas';

// Mostra uma anotação. Alterna entre leitura e edição sem sair da lista.
// A comunicação com a página é feita por callbacks: onSalvar e onExcluir.
export default function CartaoNota({ nota, onSalvar, onExcluir }) {
    const [editando, setEditando] = useState(false);

    if (editando) {
        return (
            <article className="cartao-nota cartao-nota-editando">
                <FormularioNota
                    inicial={{ data: nota.data, titulo: nota.titulo, conteudo: nota.conteudo }}
                    rotuloEnviar="Salvar alterações"
                    focar
                    onSalvar={async dados => { await onSalvar(nota, dados); setEditando(false); }}
                    onCancelar={() => setEditando(false)}
                />
            </article>
        );
    }

    const editada = nota.atualizadaEm && nota.atualizadaEm !== nota.criadaEm;
    return (
        <article className="cartao-nota">
            <div className="cartao-nota-topo">
                <h3>{nota.titulo}</h3>
                <div className="acoes-icone">
                    <Botao variante="fantasma" icone="editar" onClick={() => setEditando(true)}
                        aria-label={`Editar anotação ${nota.titulo}`} title="Editar"><span className="so-leitor">Editar</span></Botao>
                    <Botao variante="fantasma-perigo" icone="lixeira" onClick={() => onExcluir(nota)}
                        aria-label={`Excluir anotação ${nota.titulo}`} title="Excluir"><span className="so-leitor">Excluir</span></Botao>
                </div>
            </div>
            {nota.conteudo
                ? <p className="texto-nota">{nota.conteudo}</p>
                : <p className="texto-nota texto-nota-vazio">Sem texto.</p>}
            <p className="meta">
                {editada ? `Editada em ${dataHoraLocal(nota.atualizadaEm)}` : `Criada em ${dataHoraLocal(nota.criadaEm)}`}
            </p>
        </article>
    );
}
