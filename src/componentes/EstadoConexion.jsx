import { useEffect, useState } from 'react';
import { useOfertasEnVivo } from '../ws/OfertasEnVivo.jsx';
import { ESTADOS } from '../ws/conexionOfertas.js';

function segundosRestantes(proximoIntentoEn) {
  if (!proximoIntentoEn) return null;
  return Math.max(0, Math.ceil((proximoIntentoEn - Date.now()) / 1000));
}

const TEXTO = {
  [ESTADOS.CONECTANDO]: 'Conectando…',
  [ESTADOS.CONECTADO]: 'En vivo',
  [ESTADOS.RECONECTANDO]: 'Reconectando',
  [ESTADOS.SIN_RED]: 'Sin conexión a internet',
  [ESTADOS.CERRADO]: 'Desconectado',
};

/** Indicador del WebSocket de ofertas. `detallado` muestra explicación y botón de reintento. */
export function EstadoConexion({ detallado = false }) {
  const { estado, intento, proximoIntentoEn, reintentarAhora } = useOfertasEnVivo();
  const [, forzar] = useState(0);

  // refresca la cuenta regresiva cada segundo mientras se espera el siguiente intento
  useEffect(() => {
    if (estado !== ESTADOS.RECONECTANDO || !proximoIntentoEn) return undefined;
    const id = setInterval(() => forzar((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, [estado, proximoIntentoEn]);

  const restantes = segundosRestantes(proximoIntentoEn);
  const enEspera = estado === ESTADOS.RECONECTANDO && restantes != null && restantes > 0;
  const texto = enEspera ? `${TEXTO[estado]} en ${restantes} s` : TEXTO[estado];

  if (!detallado) {
    return (
      <span className={`conexion conexion--${estado}`} title="Notificaciones de ofertas en tiempo real">
        <span className="conexion__punto" aria-hidden="true" />
        <span className="conexion__texto">{texto}</span>
      </span>
    );
  }

  if (estado === ESTADOS.CONECTADO) {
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
        {estado === ESTADOS.SIN_RED
          ? 'Las ofertas nuevas aparecerán cuando vuelva la conexión.'
          : 'Las ofertas nuevas no llegarán en tiempo real hasta que se restablezca la conexión. La lista de abajo sigue disponible.'}
        {intento > 1 && estado === ESTADOS.RECONECTANDO && ` (intento ${intento})`}
      </p>
      {estado !== ESTADOS.SIN_RED && estado !== ESTADOS.CONECTANDO && (
        <button type="button" className="boton boton--secundario boton--chico" onClick={reintentarAhora}>
          Reintentar ahora
        </button>
      )}
    </div>
  );
}
