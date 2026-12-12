import { useState } from 'react';
import { useCarga } from '@/common/hooks/useCarga';
import type { TipoAviso } from '@/common/types/comunes';
import { mensajeDeError } from '@/common/utils/errores';
import { formatoMoneda } from '@/common/utils/formatters';
import { catalogoService } from '../services/catalogoService';
import type { Producto } from '../types/catalogo';
import { validarPrecio } from '../utils/reglasCatalogo';

export interface FilaPrecio {
  producto: Producto;
  precio: number | null;
  actualizadoEn: string | null;
}

export function useMisPrecios(establecimientoId: number | null) {
  const { datos, cargando, error, recargar } = useCarga(
    async ({ signal }): Promise<FilaPrecio[]> => {
      const productos = await catalogoService.buscarProductos('', { signal });
      return Promise.all(
        productos.map(async (producto) => {
          const precios = await catalogoService.preciosDeProducto(producto.id, { signal });
          const mio = precios.find((p) => p.establecimientoId === establecimientoId);
          return { producto, precio: mio ? Number(mio.precio) : null, actualizadoEn: mio?.actualizadoEn ?? null };
        }),
      );
    },
    [establecimientoId],
    'No se pudo cargar tu lista de precios.',
  );
  const [guardando, setGuardando] = useState<number | null>(null);
  const [resultado, setResultado] = useState<{ tipo: TipoAviso; texto: string } | null>(null);

  const publicar = async (producto: Producto, valor: string): Promise<boolean> => {
    const problema = validarPrecio(valor);
    if (problema) {
      setResultado({ tipo: 'error', texto: `${producto.nombre}. ${problema}` });
      return false;
    }
    setGuardando(producto.id);
    setResultado(null);
    try {
      const publicado = await catalogoService.publicarPrecio(producto.id, Number(valor.trim()));
      setResultado({ tipo: 'exito', texto: `Precio de ${producto.nombre} publicado en ${formatoMoneda(publicado.precio)}.` });
      recargar();
      return true;
    } catch (e: unknown) {
      setResultado({ tipo: 'error', texto: `No se publicó el precio de ${producto.nombre}. ${mensajeDeError(e)}` });
      return false;
    } finally {
      setGuardando(null);
    }
  };

  return { filas: datos, cargando, error, recargar, guardando, resultado, limpiarResultado: () => setResultado(null), publicar };
}
