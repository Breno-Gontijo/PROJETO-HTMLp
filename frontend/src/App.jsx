import { useEffect } from 'react';
import Avisos from './componentes/Avisos';
import Cabecalho from './componentes/Cabecalho';
import Rodape from './componentes/Rodape';
import { AgendaProvider } from './estado/AgendaContext';
import { AvisosProvider } from './estado/AvisosContext';
import PaginaAnotacoes from './paginas/PaginaAnotacoes';
import PaginaCalendario from './paginas/PaginaCalendario';
import PaginaNaoEncontrada from './paginas/PaginaNaoEncontrada';
import PaginaTarefaDetalhes from './paginas/PaginaTarefaDetalhes';
import PaginaTarefaForm from './paginas/PaginaTarefaForm';
import { resolver, useRota } from './roteamento/roteador';

// Tabela de rotas: a ordem importa ("/tarefas/nova" vem antes de "/tarefas/:id").
const ROTAS = [
    ['/', PaginaCalendario],
    ['/tarefas/nova', PaginaTarefaForm],
    ['/tarefas/:id/editar', PaginaTarefaForm],
    ['/tarefas/:id', PaginaTarefaDetalhes],
    ['/anotacoes', PaginaAnotacoes]
];

const TITULOS = {
    '/': 'Calendário', '/anotacoes': 'Anotações', '/tarefas/nova': 'Nova tarefa'
};

export default function App() {
    const rota = useRota();
    const encontrada = resolver(rota.caminho, ROTAS);
    const Pagina = encontrada ? encontrada.Componente : PaginaNaoEncontrada;

    useEffect(() => {
        window.scrollTo(0, 0);
        const parte = TITULOS[rota.caminho] || (encontrada ? 'Tarefa' : 'Página não encontrada');
        document.title = `AgendaFácil - ${parte}`;
    }, [rota.caminho, encontrada]);

    return (
        <AvisosProvider>
            <AgendaProvider>
                <Cabecalho caminho={rota.caminho} />
                <main className="conteudo">
                    {/* key: ao mudar de rota (ou de parâmetros) a página é montada do zero. */}
                    <Pagina key={`${rota.caminho}?${rota.params}`}
                        params={encontrada ? encontrada.params : {}} consulta={rota.params} />
                </main>
                <Rodape />
                <Avisos />
            </AgendaProvider>
        </AvisosProvider>
    );
}
