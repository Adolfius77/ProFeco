import { useState } from 'react';
import type { Errores } from '@/common/types/comunes';
import { mensajeDeError } from '@/common/utils/errores';
import { opinionesService } from '../services/opinionesService';
import type { Sugerencia } from '../types/opiniones';
import { validarSugerencia, type FormularioSugerencia } from '../utils/reglasOpiniones';

const VACIO: FormularioSugerencia = { establecimientoId: '', descripcion: '' };

export function useSugerir(nombreDe: (id: number) => string, alCrear: () => void) {
  const [form, setForm] = useState<FormularioSugerencia>(VACIO);
  const [errores, setErrores] = useState<Errores<keyof FormularioSugerencia>>({});
  const [enviando, setEnviando] = useState(false);
  const [errorMensaje, setErrorMensaje] = useState<string | null>(null);
  const [creada, setCreada] = useState<Sugerencia | null>(null);

  const asignar = (cambios: Partial<FormularioSugerencia>) => {
    setForm((f) => ({ ...f, ...cambios }));
    setErrores((er) => {
      const copia = { ...er };
      (Object.keys(cambios) as (keyof FormularioSugerencia)[]).forEach((k) => delete copia[k]);
      return copia;
    });
  };

  const enviar = async (): Promise<keyof FormularioSugerencia | null> => {
    const encontrados = validarSugerencia(form);
    setErrores(encontrados);
    const primero = (Object.keys(encontrados) as (keyof FormularioSugerencia)[])[0];
    if (primero) return primero;

    const establecimientoId = Number(form.establecimientoId);
    setEnviando(true);
    setErrorMensaje(null);
    try {
      const sugerencia = await opinionesService.sugerir({
        establecimientoId,
        establecimiento: nombreDe(establecimientoId),
        descripcion: form.descripcion.trim(),
      });
      setCreada(sugerencia);
      setForm({ ...VACIO, establecimientoId: form.establecimientoId });
      alCrear();
    } catch (e: unknown) {
      setErrorMensaje(mensajeDeError(e, 'No pudimos guardar tu sugerencia. Inténtalo de nuevo.'));
    } finally {
      setEnviando(false);
    }
    return null;
  };

  return { form, errores, asignar, enviar, enviando, errorMensaje, creada, cerrarAviso: () => setCreada(null) };
}
