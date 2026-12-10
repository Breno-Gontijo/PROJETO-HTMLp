export default function EstadoVazio({ titulo, children, acao }) {
    return (
        <div className="estado-vazio">
            <p className="estado-vazio-titulo">{titulo}</p>
            {children && <p>{children}</p>}
            {acao}
        </div>
    );
}
