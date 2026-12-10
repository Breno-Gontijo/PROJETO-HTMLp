import { useListaAvisos } from '../estado/AvisosContext';
import Icone from './Icone';

// Área fixa que mostra os avisos disparados por useAvisos().
export default function Avisos() {
    const { avisos, remover } = useListaAvisos();
    return (
        <div className="avisos" aria-live="polite">
            {avisos.map(aviso => (
                <div key={aviso.id} className={`aviso aviso-${aviso.tipo}`} role={aviso.tipo === 'erro' ? 'alert' : 'status'}>
                    <span>{aviso.texto}</span>
                    <button type="button" aria-label="Fechar aviso" onClick={() => remover(aviso.id)}>
                        <Icone nome="fechar" tamanho={16} />
                    </button>
                </div>
            ))}
        </div>
    );
}
