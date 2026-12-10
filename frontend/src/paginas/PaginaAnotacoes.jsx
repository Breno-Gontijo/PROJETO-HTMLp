import { useMemo, useState } from 'react';
import Alerta from '../componentes/Alerta';
import Botao from '../componentes/Botao';
import CartaoNota from '../componentes/CartaoNota';
import Carregando from '../componentes/Carregando';
import Confirmacao from '../componentes/Confirmacao';
import EstadoVazio from '../componentes/EstadoVazio';
import FormularioNota from '../componentes/FormularioNota';
import Icone from '../componentes/Icone';
import ListaDias from '../componentes/ListaDias';
import { useAvisos } from '../estado/AvisosContext';
import { useRecurso } from '../estado/AgendaContext';
import { dataBR, dataExtenso, dataValida, hojeISO, rotuloRelativo, somarDias } from '../utilitarios/datas';

export default function PaginaAnotacoes({ consulta }) {
    const anotacoes = useRecurso('anotacoes');
    const avisos = useAvisos();
    const hoje = hojeISO();

    const [dia, setDia] = useState(dataValida(consulta.get('data')) ? consulta.get('data') : hoje);
    const [busca, setBusca] = useState('');
    const [aExcluir, setAExcluir] = useState(null);
    const [excluindo, setExcluindo] = useState(false);

    const doDia = useMemo(() => anotacoes.itens.filter(n => n.data === dia), [anotacoes.itens, dia]);
    const relativo = rotuloRelativo(dia);

    async function criar(dados) {
        const nova = await anotacoes.criar(dados);
        avisos.sucesso(`Anotação salva para ${dataBR(nova.data)}.`);
        setDia(nova.data); // mostra o dia onde a anotação foi gravada
    }

    async function editar(nota, dados) {
        const atualizada = await anotacoes.atualizar(nota.id, dados);
        avisos.sucesso('Anotação atualizada.');
        setDia(atualizada.data);
    }

    async function confirmarExclusao() {
        setExcluindo(true);
        try {
            await anotacoes.excluir(aExcluir.id);
            avisos.sucesso('Anotação excluída.');
        } catch (e) {
            avisos.erro(`Erro ao excluir: ${e.message}`);
        } finally {
            setExcluindo(false);
            setAExcluir(null);
        }
    }

    const carregando = anotacoes.status === 'carregando' || anotacoes.status === 'ocioso';

    return (
        <>
            <section className="intro">
                <h1>Anotações</h1>
                <p>Escreva lembretes e listas para qualquer dia, inclusive dias que ainda vão chegar.</p>
            </section>

            <div className="layout-anotacoes">
                <div className="coluna-principal">
                    <div className="navegador-dia">
                        <Botao variante="neutro" icone="esquerda" onClick={() => setDia(somarDias(dia, -1))}
                            aria-label="Dia anterior"><span className="so-leitor">Dia anterior</span></Botao>
                        <label className="so-leitor" htmlFor="seletor-dia">Escolher o dia</label>
                        <input id="seletor-dia" type="date" value={dia}
                            onChange={e => dataValida(e.target.value) && setDia(e.target.value)} />
                        <Botao variante="neutro" icone="direita" onClick={() => setDia(somarDias(dia, 1))}
                            aria-label="Próximo dia"><span className="so-leitor">Próximo dia</span></Botao>
                        <Botao variante="neutro" onClick={() => setDia(hoje)} disabled={dia === hoje}>Hoje</Botao>
                    </div>

                    <header className="titulo-dia">
                        <h2>{dataExtenso(dia)}</h2>
                        {relativo && <span className="selo selo-neutro">{relativo}</span>}
                    </header>

                    {carregando && <Carregando texto="Carregando anotações..." />}

                    {anotacoes.status === 'erro' && (
                        <Alerta tipo="erro" acao={<Botao onClick={() => anotacoes.carregar()}>Tentar novamente</Botao>}>
                            Erro ao carregar as anotações: {anotacoes.erro}
                        </Alerta>
                    )}

                    {anotacoes.status === 'sucesso' && (
                        <>
                            {doDia.length === 0 ? (
                                <EstadoVazio titulo="Nenhuma anotação para este dia.">
                                    Use o formulário abaixo para criar a primeira.
                                </EstadoVazio>
                            ) : (
                                <div className="lista-notas">
                                    {doDia.map(nota => (
                                        <CartaoNota key={nota.id} nota={nota} onSalvar={editar} onExcluir={setAExcluir} />
                                    ))}
                                </div>
                            )}

                            <section className="cartao nova-nota" aria-labelledby="titulo-nova-nota">
                                <h3 id="titulo-nova-nota">Nova anotação</h3>
                                <p className="meta">
                                    Ela será gravada no dia escolhido no campo abaixo, que começa com o dia que você está vendo.
                                </p>
                                <FormularioNota
                                    key={dia}
                                    inicial={{ data: dia, titulo: '', conteudo: '' }}
                                    rotuloEnviar="Salvar anotação"
                                    limparAoSalvar
                                    onSalvar={criar}
                                />
                            </section>
                        </>
                    )}
                </div>

                <aside className="coluna-lateral" aria-label="Dias com anotações">
                    <h2>Dias com anotações</h2>
                    <div className="busca">
                        <Icone nome="buscar" tamanho={16} />
                        <input type="search" value={busca} onChange={e => setBusca(e.target.value)}
                            placeholder="Buscar nas anotações" aria-label="Buscar nas anotações" />
                    </div>
                    {anotacoes.status === 'sucesso' && (
                        <ListaDias anotacoes={anotacoes.itens} diaAtual={dia} busca={busca} hoje={hoje} onEscolher={setDia} />
                    )}
                </aside>
            </div>

            <Confirmacao
                aberto={Boolean(aExcluir)}
                titulo="Excluir esta anotação?"
                texto={aExcluir ? `A anotação "${aExcluir.titulo}" será removida permanentemente.` : ''}
                rotuloConfirmar="Excluir anotação"
                carregando={excluindo}
                onConfirmar={confirmarExclusao}
                onCancelar={() => setAExcluir(null)}
            />
        </>
    );
}
