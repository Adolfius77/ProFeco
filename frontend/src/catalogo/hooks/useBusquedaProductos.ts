import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useProductos } from './useProductos';

const PAUSA_MS = 350;

export function useBusquedaProductos() {
  const [parametros, setParametros] = useSearchParams();
  const consulta = parametros.get('q') || '';
  const [texto, setTexto] = useState(consulta);

  const aplicar = (valor: string) => setParametros(valor.trim() ? { q: valor.trim() } : {}, { replace: true });

  useEffect(() => {
    const id = setTimeout(() => {
      if (texto.trim() !== consulta) setParametros(texto.trim() ? { q: texto.trim() } : {}, { replace: true });
    }, PAUSA_MS);
    return () => clearTimeout(id);
  }, [texto, consulta, setParametros]);

  const productos = useProductos(consulta);

  return { texto, setTexto, consulta, buscarAhora: () => aplicar(texto), ...productos };
}
