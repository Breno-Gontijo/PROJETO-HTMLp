import Botao from '../componentes/Botao';
import EstadoVazio from '../componentes/EstadoVazio';

export default function PaginaNaoEncontrada() {
    return (
        <EstadoVazio titulo="Página não encontrada." acao={<Botao para="/">Voltar ao calendário</Botao>}>
            O endereço acessado não existe no AgendaFácil.
        </EstadoVazio>
    );
}
