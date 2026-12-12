import type { ReactNode } from 'react';

interface CampoProps {
  id: string;
  etiqueta: string;
  error?: string;
  ayuda?: string | null;
  children: ReactNode;
}

export function Campo({ id, etiqueta, error, ayuda, children }: CampoProps) {
  return (
    <div className="campo">
      <label htmlFor={id}>{etiqueta}</label>
      {children}
      {ayuda && <p className="campo__ayuda">{ayuda}</p>}
      {error && (
        <p id={`${id}-error`} className="campo__error">
          {error}
        </p>
      )}
    </div>
  );
}

export function atributosDeCampo(id: string, error?: string) {
  return {
    id,
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? `${id}-error` : undefined,
  };
}
