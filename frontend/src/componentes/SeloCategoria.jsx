export const NOMES_CATEGORIA = { estudos: 'Estudos', trabalho: 'Trabalho', pessoal: 'Pessoal' };

export default function SeloCategoria({ categoria }) {
    return (
        <span className={`selo cat-${categoria}`}>
            {NOMES_CATEGORIA[categoria] || categoria}
        </span>
    );
}
