import { useEffect, useState } from 'react';
import { useOfertasEnVivo } from '../context/OfertasEnVivoContext';
import { ESTADOS, type EstadoConexion } from '../services/conexionOfertas';

const TEXTO: Record<EstadoConexion, string> = {
  [ESTADOS.CONECTANDO]: 'Conectando…',
  [ESTADOS.CONECTADO]: 'En vivo',
  [ESTADOS.RECONECTANDO]: 'Reconectando',
  [ESTADOS.SIN_RED]: 'Sin conexión a internet',
  [ESTADOS.RECHAZADO]: 'Sesión vencida',
  [ESTADOS.CERRADO]: 'Desconectado',
};

function segundosRestantes(proximoIntentoEn: number | null): number | null {
  if (!proximoIntentoEn) return null;
  return Math.max(0, Math.ceil((proximoIntentoEn - Date.now()) / 1000));
}

export function useEstadoConexion() {
  const { estado, intento, proximoIntentoEn, reintentarAhora } = useOfertasEnVivo();
  const [, forzar] = useState(0);

  useEffect(() => {
    if (estado !== ESTADOS.RECONECTANDO || !proximoIntentoEn) return undefined;
    const id = setInterval(() => forzar((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, [estado, proximoIntentoEn]);

  const restantes = segundosRestantes(proximoIntentoEn);
  const enEspera = estado === ESTADOS.RECONECTANDO && restantes != null && restantes > 0;

  return {
    estado,
    intento,
    texto: enEspera ? `${TEXTO[estado]} en ${restantes} s` : TEXTO[estado],
    conectado: estado === ESTADOS.CONECTADO,
    sinRed: estado === ESTADOS.SIN_RED,
    rechazado: estado === ESTADOS.RECHAZADO,
    puedeReintentar: estado !== ESTADOS.SIN_RED && estado !== ESTADOS.CONECTANDO && estado !== ESTADOS.RECHAZADO,
    reconectando: estado === ESTADOS.RECONECTANDO,
    reintentarAhora,
  };
}
