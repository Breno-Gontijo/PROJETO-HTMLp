import Icone from './Icone';

// Botão reutilizável. Aceita variante visual, ícone e estado "carregando".
// Se receber "para", vira um link (mantém a mesma aparência).
export default function Botao({
    variante = 'primario', icone, carregando = false, textoCarregando,
    para, children, className = '', disabled, type = 'button', ...resto
}) {
    const classes = `botao botao-${variante} ${className}`.trim();
    const conteudo = (
        <>
            {carregando ? <span className="giro" aria-hidden="true" /> : icone && <Icone nome={icone} />}
            <span>{carregando && textoCarregando ? textoCarregando : children}</span>
        </>
    );
    if (para) return <a className={classes} href={`#${para}`} {...resto}>{conteudo}</a>;
    return (
        <button type={type} className={classes} disabled={disabled || carregando} {...resto}>
            {conteudo}
        </button>
    );
}
