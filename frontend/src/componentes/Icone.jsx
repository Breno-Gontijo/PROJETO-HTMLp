// Ícones em SVG embutido (sem dependências externas).
const caminhos = {
    mais: 'M12 5v14M5 12h14',
    editar: 'M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4',
    lixeira: 'M4 7h16M10 11v6M14 11v6M6 7l1 12h10l1-12M9 7V4h6v3',
    nota: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5',
    check: 'M5 12.5l4.5 4.5L19 7.5',
    relogio: 'M12 7v5l3 2M12 21a9 9 0 100-18 9 9 0 000 18z',
    esquerda: 'M15 5l-7 7 7 7',
    direita: 'M9 5l7 7-7 7',
    buscar: 'M11 18a7 7 0 100-14 7 7 0 000 14zM20 20l-4-4',
    calendario: 'M5 5h14v15H5zM5 10h14M9 3v4M15 3v4',
    desfazer: 'M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3',
    fechar: 'M6 6l12 12M18 6L6 18'
};

export default function Icone({ nome, tamanho = 18 }) {
    return (
        <svg className="icone" width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
            aria-hidden="true" focusable="false">
            <path d={caminhos[nome]} />
        </svg>
    );
}
