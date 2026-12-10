import { Link } from '../roteamento/roteador';

const itens = [
    { para: '/', rotulo: 'Calendário', ativo: c => c === '/' || c.startsWith('/tarefas') },
    { para: '/anotacoes', rotulo: 'Anotações', ativo: c => c.startsWith('/anotacoes') }
];

export default function Cabecalho({ caminho }) {
    return (
        <header className="cabecalho">
            <Link para="/" className="marca">AgendaFácil</Link>
            <nav aria-label="Principal">
                {itens.map(item => (
                    <Link key={item.para} para={item.para}
                        aria-current={item.ativo(caminho) ? 'page' : undefined}>
                        {item.rotulo}
                    </Link>
                ))}
                <Link para="/tarefas/nova" className="nav-destaque">+ Nova tarefa</Link>
            </nav>
        </header>
    );
}
