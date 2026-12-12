import { useState } from 'react';
import { ApiError } from '@/common/api/cliente';
import type { TipoAviso } from '@/common/types/comunes';
import { mensajeDeError } from '@/common/utils/errores';
import { reportesService } from '../services/reportesService';
import type { Reporte } from '../types/reporte';

export type AccionRevision = 'validar' | 'rechazar';

export function useRevisarReporte(alCambiar: () => void) {
  const [procesando, setProcesando] = useState<number | null>(null);
  const [resultado, setResultado] = useState<{ tipo: TipoAviso; texto: string } | null>(null);

  const revisar = async (reporte: Reporte, accion: AccionRevision): Promise<boolean> => {
    setProcesando(reporte.id);
    setResultado(null);
    try {
      const r = accion === 'validar' ? await reportesService.validar(reporte.id) : await reportesService.rechazar(reporte.id);
      setResultado({ tipo: 'exito', texto: `Reporte #${r.id} ${accion === 'validar' ? 'validado' : 'rechazado'}.` });
      alCambiar();
      return true;
    } catch (e: unknown) {
      setResultado({ tipo: 'error', texto: `No se pudo actualizar el reporte #${reporte.id}: ${mensajeDeError(e)}` });
      if (e instanceof ApiError && e.estado === 409) alCambiar();
      return false;
    } finally {
      setProcesando(null);
    }
  };

  return { procesando, resultado, revisar, limpiarResultado: () => setResultado(null) };
}
