import { useState, type ChangeEvent } from 'react';
import type { Errores } from '@/common/types/comunes';
import { mensajeDeError } from '@/common/utils/errores';
import { hoyIso } from '@/common/utils/formatters';
import { useProductos } from '@/catalogo/hooks/useProductos';
import { ofertasService } from '../services/ofertasService';
import type { Oferta } from '../types/oferta';
import { validarOferta, type FormularioOferta } from '../utils/reglasOfertas';

const VACIO: FormularioOferta = { productoId: '', precioOferta: '', vigenteHasta: '' };

export function useNuevaOferta() {
  const catalogo = useProductos();
  const [form, setForm] = useState<FormularioOferta>(VACIO);
  const [errores, setErrores] = useState<Errores<keyof FormularioOferta>>({});
  const [enviando, setEnviando] = useState(false);
  const [errorMensaje, setErrorMensaje] = useState<string | null>(null);
  const [creada, setCreada] = useState<Oferta | null>(null);
  const hoy = hoyIso();

  const cambiar = (campo: keyof FormularioOferta) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((f) => ({ ...f, [campo]: e.target.value }));
    setErrores((er) => ({ ...er, [campo]: undefined }));
  };

  const publicar = async (): Promise<keyof FormularioOferta | null> => {
    const encontrados = validarOferta(form, hoy);
    setErrores(encontrados);
    const primero = (Object.keys(encontrados) as (keyof FormularioOferta)[])[0];
    if (primero) return primero;

    const producto = catalogo.productos?.find((p) => String(p.id) === form.productoId);
    if (!producto) return 'productoId';

    setEnviando(true);
    setErrorMensaje(null);
    try {
      const oferta = await ofertasService.crear({
        productoId: producto.id,
        producto: producto.nombre,
        precioOferta: Number(form.precioOferta),
        vigenteHasta: form.vigenteHasta,
      });
      setCreada(oferta);
      setForm(VACIO);
    } catch (e: unknown) {
      setErrorMensaje(mensajeDeError(e, 'No pudimos publicar la oferta. Inténtalo de nuevo.'));
    } finally {
      setEnviando(false);
    }
    return null;
  };

  return {
    catalogo,
    form,
    errores,
    cambiar,
    publicar,
    enviando,
    errorMensaje,
    creada,
    cerrarAviso: () => setCreada(null),
    hoy,
  };
}
