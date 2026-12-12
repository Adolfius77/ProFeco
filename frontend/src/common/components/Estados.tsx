import type { ReactNode } from 'react';
import type { TipoAviso } from '../types/comunes';

export function Cargando({ texto = 'Cargando…' }: { texto?: string }) {
  return (
    <div className="estado estado--carga" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <span>{texto}</span>
    </div>
  );
}

interface MensajeErrorProps {
  error: string | null;
  alReintentar?: () => void;
  titulo?: string;
}

export function MensajeError({ error, alReintentar, titulo = 'No se pudo cargar la información' }: MensajeErrorProps) {
  if (!error) return null;
  return (
    <div className="estado estado--error" role="alert">
      <p className="estado__titulo">{titulo}</p>
      <p>{error}</p>
      {alReintentar && (
        <button type="button" className="boton boton--secundario" onClick={alReintentar}>
          Reintentar
        </button>
      )}
    </div>
  );
}

export function Vacio({ titulo, children }: { titulo: string; children?: ReactNode }) {
  return (
    <div className="estado estado--vacio">
      <p className="estado__titulo">{titulo}</p>
      {children && <div>{children}</div>}
    </div>
  );
}

interface AvisoProps {
  tipo?: TipoAviso;
  children: ReactNode;
  alCerrar?: () => void;
}

export function Aviso({ tipo = 'info', children, alCerrar }: AvisoProps) {
  return (
    <div className={`aviso aviso--${tipo}`} role={tipo === 'error' ? 'alert' : 'status'}>
      <div>{children}</div>
      {alCerrar && (
        <button type="button" className="aviso__cerrar" onClick={alCerrar} aria-label="Cerrar aviso">
          ×
        </button>
      )}
    </div>
  );
}
