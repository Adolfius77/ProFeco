import { useEstadoConexion } from '../hooks/useEstadoConexion';

export function EstadoConexion({ detallado = false }: { detallado?: boolean }) {
  const { estado, intento, texto, conectado, sinRed, rechazado, puedeReintentar, reconectando, reintentarAhora } = useEstadoConexion();

  if (!detallado) {
    return (
      <span className={`conexion conexion--${estado}`} title="Notificaciones de ofertas en tiempo real">
        <span className="conexion__punto" aria-hidden="true" />
        <span className="conexion__texto">{texto}</span>
      </span>
    );
  }

  if (conectado) {
    return (
      <p className="conexion-detalle conexion-detalle--ok" role="status">
        <span className="conexion__punto" aria-hidden="true" />
        <span>Recibiendo nuevas ofertas en tiempo real.</span>
      </p>
    );
  }

  return (
    <div className="conexion-detalle conexion-detalle--alerta" role="status" aria-live="polite">
      <p>
        <strong>{texto}.</strong>{' '}
        {rechazado
          ? 'Cierra sesión y vuelve a entrar para recibir ofertas en tiempo real. La lista de abajo sigue disponible.'
          : sinRed
          ? 'Las ofertas nuevas aparecerán cuando vuelva la conexión.'
          : 'Las ofertas nuevas no llegarán en tiempo real hasta que se restablezca la conexión. La lista de abajo sigue disponible.'}
        {intento > 1 && reconectando && ` (intento ${intento})`}
      </p>
      {puedeReintentar && (
        <button type="button" className="boton boton--secundario boton--chico" onClick={reintentarAhora}>
          Reintentar ahora
        </button>
      )}
    </div>
  );
}
