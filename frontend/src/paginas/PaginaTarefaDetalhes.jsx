import { useState } from 'react';
import Alerta from '../componentes/Alerta';
import Botao from '../componentes/Botao';
import Carregando from '../componentes/Carregando';
import Confirmacao from '../componentes/Confirmacao';
import SeloCategoria from '../componentes/SeloCategoria';
import { useAvisos } from '../estado/AvisosContext';
import { useRecurso } from '../estado/AgendaContext';
import { useItem } from '../estado/useItem';
import { navegar } from '../roteamento/roteador';
import { tarefasApi } from '../servicos/api';
import { dataExtenso, dataHoraLocal } from '../utilitarios/datas';

export default function PaginaTarefaDetalhes({ params }) {
    const { id } = params;
    const { status, item: tarefa, erro, recarregar, definirItem } = useItem(tarefasApi, id);
    const tarefas = useRecurso('tarefas');
    const avisos = useAvisos();
    const [alternando, setAlternando] = useState(false);
    const [confirmando, setConfirmando] = useState(false);
    const [excluindo, setExcluindo] = useState(false);

    async function alternarConclusao() {
        setAlternando(true);
        try {
            const atualizada = await tarefas.atualizar(tarefa.id, { concluida: !tarefa.concluida });
            definirItem(atualizada);
            avisos.sucesso(atualizada.concluida ? 'Tarefa marcada como concluída!' : 'Tarefa reaberta.');
        } catch (e) {
            avisos.erro(`Erro ao atualizar: ${e.message}`);
        } finally {
            setAlternando(false);
        }
    }

    async function excluir() {
        setExcluindo(true);
        try {
            await tarefas.excluir(tarefa.id);
            avisos.sucesso('Tarefa excluída com sucesso.');
            navegar(`/?data=${tarefa.data}`);
        } catch (e) {
            setExcluindo(false);
            setConfirmando(false);
            avisos.erro(`Erro ao excluir: ${e.message}`);
        }
    }

    return (
        <>
            <section className="intro">
                <h1>Detalhes da tarefa</h1>
                <p>Veja as informações da tarefa selecionada.</p>
            </section>

            {status === 'carregando' && <Carregando texto="Carregando dados da tarefa..." />}

            {status === 'erro' && (
                <Alerta tipo="erro" acao={
                    <div className="botoes">
                        <Botao variante="neutro" para="/">Voltar ao calendário</Botao>
                        <Botao onClick={recarregar}>Tentar novamente</Botao>
                    </div>
                }>Não foi possível abrir a tarefa. {erro}</Alerta>
            )}

            {status === 'sucesso' && (
                <article className="cartao detalhes">
                    <div className="detalhes-topo">
                        <SeloCategoria categoria={tarefa.categoria} />
                        {tarefa.concluida && <span className="selo selo-concluida">Concluída</span>}
                    </div>
                    <h2 className={tarefa.concluida ? 'riscado' : ''}>{tarefa.titulo}</h2>

                    <dl className="dados">
                        <div><dt>Data</dt><dd>{dataExtenso(tarefa.data)}</dd></div>
                        <div><dt>Horário</dt><dd>{tarefa.horario}</dd></div>
                    </dl>

                    <div className="descricao">
                        <strong>Descrição</strong>
                        <p>{tarefa.descricao || 'Sem descrição.'}</p>
                    </div>

                    <p className="meta">
                        Criada em {dataHoraLocal(tarefa.criadaEm)}
                        {tarefa.atualizadaEm !== tarefa.criadaEm && ` · alterada em ${dataHoraLocal(tarefa.atualizadaEm)}`}
                    </p>

                    <div className="botoes botoes-detalhes">
                        <Botao variante="neutro" icone="esquerda" para={`/?data=${tarefa.data}`}>Voltar</Botao>
                        <Botao variante="neutro" icone="nota" para={`/anotacoes?data=${tarefa.data}`}>Anotações do dia</Botao>
                        <Botao variante="neutro" icone="editar" para={`/tarefas/${tarefa.id}/editar`}>Editar</Botao>
                        <Botao variante="sucesso" icone={tarefa.concluida ? 'desfazer' : 'check'}
                            onClick={alternarConclusao} carregando={alternando} textoCarregando="Atualizando...">
                            {tarefa.concluida ? 'Reabrir tarefa' : 'Marcar como concluída'}
                        </Botao>
                        <Botao variante="perigo" icone="lixeira" onClick={() => setConfirmando(true)}>Excluir</Botao>
                    </div>
                </article>
            )}

            <Confirmacao
                aberto={confirmando}
                titulo="Excluir esta tarefa?"
                texto={tarefa ? `A tarefa "${tarefa.titulo}" será removida permanentemente.` : ''}
                rotuloConfirmar="Excluir tarefa"
                carregando={excluindo}
                onConfirmar={excluir}
                onCancelar={() => setConfirmando(false)}
            />
        </>
    );
}
