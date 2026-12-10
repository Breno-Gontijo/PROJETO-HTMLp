export default function Carregando({ texto = 'Carregando...' }) {
    return (
        <div className="carregando" role="status" aria-live="polite">
            <span className="giro giro-grande" aria-hidden="true" />
            <span>{texto}</span>
        </div>
    );
}
