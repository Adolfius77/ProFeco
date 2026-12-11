/** Estados reutilizables: carga, error, vacío. */

export function Cargando({ texto = 'Cargando…' }) {
  return (
    <div className="estado estado--carga" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <span>{texto}</span>
    </div>
  );
}

export function MensajeError({ error, alReintentar, titulo = 'No se pudo cargar la información' }) {
  if (!error) return null;
  return (
    <div className="estado estado--error" role="alert">
      <p className="estado__titulo">{titulo}</p>
      <p>{error.message}</p>
      {alReintentar && (
        <button type="button" className="boton boton--secundario" onClick={alReintentar}>
          Reintentar
        </button>
      )}
    </div>
  );
}

export function Vacio({ titulo, children }) {
  return (
    <div className="estado estado--vacio">
      <p className="estado__titulo">{titulo}</p>
      {children && <div>{children}</div>}
    </div>
  );
}

export function Aviso({ tipo = 'info', children, alCerrar }) {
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
