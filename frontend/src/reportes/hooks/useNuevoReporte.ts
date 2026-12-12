import { useState, type ChangeEvent } from 'react';
import type { Errores } from '@/common/types/comunes';
import { mensajeDeError } from '@/common/utils/errores';
import { usePreciosDeProducto } from '@/catalogo/hooks/usePreciosDeProducto';
import { useProductos } from '@/catalogo/hooks/useProductos';
import { reportesService } from '../services/reportesService';
import type { Reporte } from '../types/reporte';
import { validarFormularioReporte, type FormularioReporte } from '../utils/reglasReportes';

const VACIO: FormularioReporte = { productoId: '', establecimientoId: '', precioPublicado: '', precioCobrado: '', comentario: '' };

export function useNuevoReporte() {
  const catalogo = useProductos();
  const [form, setForm] = useState<FormularioReporte>(VACIO);
  const precios = usePreciosDeProducto(form.productoId || null);
  const [errores, setErrores] = useState<Errores<keyof FormularioReporte>>({});
  const [enviando, setEnviando] = useState(false);
  const [errorMensaje, setErrorMensaje] = useState<string | null>(null);
  const [creado, setCreado] = useState<Reporte | null>(null);

  const asignar = (cambios: Partial<FormularioReporte>) => {
    setForm((f) => ({ ...f, ...cambios }));
    setErrores((er) => {
      const copia = { ...er };
      (Object.keys(cambios) as (keyof FormularioReporte)[]).forEach((k) => delete copia[k]);
      return copia;
    });
  };

  const elegirProducto = (e: ChangeEvent<HTMLSelectElement>) =>
    asignar({ productoId: e.target.value, establecimientoId: '', precioPublicado: '' });

  const elegirEstablecimiento = (e: ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    const precio = precios.precios?.find((p) => String(p.establecimientoId) === id);
    asignar({ establecimientoId: id, precioPublicado: precio ? String(precio.precio) : '' });
  };

  const enviar = async (): Promise<keyof FormularioReporte | null> => {
    const encontrados = validarFormularioReporte(form);
    setErrores(encontrados);
    const primero = (Object.keys(encontrados) as (keyof FormularioReporte)[])[0];
    if (primero) return primero;

    const producto = catalogo.productos?.find((p) => String(p.id) === form.productoId);
    const precio = precios.precios?.find((p) => String(p.establecimientoId) === form.establecimientoId);
    if (!producto || !precio) return 'establecimientoId';

    setEnviando(true);
    setErrorMensaje(null);
    try {
      const reporte = await reportesService.crear({
        establecimientoId: precio.establecimientoId,
        establecimiento: precio.establecimiento,
        productoId: producto.id,
        producto: producto.nombre,
        precioPublicado: Number(form.precioPublicado),
        precioCobrado: Number(form.precioCobrado),
        comentario: form.comentario.trim(),
      });
      setCreado(reporte);
      setForm(VACIO);
    } catch (e: unknown) {
      setErrorMensaje(mensajeDeError(e, 'No pudimos enviar el reporte. Inténtalo de nuevo.'));
    } finally {
      setEnviando(false);
    }
    return null;
  };

  return {
    catalogo,
    precios,
    form,
    errores,
    asignar,
    elegirProducto,
    elegirEstablecimiento,
    enviar,
    enviando,
    errorMensaje,
    creado,
    cerrarAviso: () => setCreado(null),
  };
}
