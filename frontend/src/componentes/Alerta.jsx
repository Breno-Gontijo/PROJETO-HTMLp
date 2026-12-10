// Mensagem de erro, informação ou sucesso, com ação opcional ("Tentar novamente").
export default function Alerta({ tipo = 'erro', children, acao }) {
    return (
        <div className={`alerta alerta-${tipo}`} role={tipo === 'erro' ? 'alert' : 'status'}>
            <p>{children}</p>
            {acao}
        </div>
    );
}
