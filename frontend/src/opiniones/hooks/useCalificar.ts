import { useState } from 'react';
import type { Errores } from '@/common/types/comunes';
import { mensajeDeError } from '@/common/utils/errores';
import { opinionesService } from '../services/opinionesService';
import type { Calificacion } from '../types/opiniones';
import { validarCalificacion, type FormularioCalificacion } from '../utils/reglasOpiniones';

const VACIO: FormularioCalificacion = { establecimientoId: '', estrellas: 0, comentario: '' };

export function useCalificar(nombreDe: (id: number) => string) {
  const [form, setForm] = useState<FormularioCalificacion>(VACIO);
  const [errores, setErrores] = useState<Errores<keyof FormularioCalificacion>>({});
  const [enviando, setEnviando] = useState(false);
  const [errorMensaje, setErrorMensaje] = useState<string | null>(null);
  const [creada, setCreada] = useState<Calificacion | null>(null);

  const asignar = (cambios: Partial<FormularioCalificacion>) => {
    setForm((f) => ({ ...f, ...cambios }));
    setErrores((er) => {
      const copia = { ...er };
      (Object.keys(cambios) as (keyof FormularioCalificacion)[]).forEach((k) => delete copia[k]);
      return copia;
    });
  };

  const enviar = async (): Promise<keyof FormularioCalificacion | null> => {
    const encontrados = validarCalificacion(form);
    setErrores(encontrados);
    const primero = (Object.keys(encontrados) as (keyof FormularioCalificacion)[])[0];
    if (primero) return primero;

    const establecimientoId = Number(form.establecimientoId);
    setEnviando(true);
    setErrorMensaje(null);
    try {
      const calificacion = await opinionesService.calificar({
        establecimientoId,
        establecimiento: nombreDe(establecimientoId),
        estrellas: form.estrellas,
        comentario: form.comentario.trim() || null,
      });
      setCreada(calificacion);
      setForm({ ...VACIO, establecimientoId: form.establecimientoId });
    } catch (e: unknown) {
      setErrorMensaje(mensajeDeError(e, 'No pudimos guardar tu calificación. Inténtalo de nuevo.'));
    } finally {
      setEnviando(false);
    }
    return null;
  };

  return { form, errores, asignar, enviar, enviando, errorMensaje, creada, cerrarAviso: () => setCreada(null) };
}
