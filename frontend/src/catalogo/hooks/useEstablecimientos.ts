import { useMemo } from 'react';
import { useCarga } from '@/common/hooks/useCarga';
import { catalogoService } from '../services/catalogoService';

export function useEstablecimientos() {
  const { datos, cargando, error } = useCarga(({ signal }) => catalogoService.listarEstablecimientos({ signal }), []);
  const nombres = useMemo(() => new Map((datos ?? []).map((e) => [e.id, e.nombre])), [datos]);

  const nombreDe = (id: number) => nombres.get(id) ?? `Establecimiento #${id}`;

  return { establecimientos: datos, cargando, error, nombreDe };
}
