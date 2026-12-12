export interface ConSenal {
  signal?: AbortSignal;
}

export type Errores<K extends string> = Partial<Record<K, string>>;

export type TipoAviso = 'info' | 'exito' | 'advertencia' | 'error';
