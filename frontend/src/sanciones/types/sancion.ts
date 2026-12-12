
export interface Amonestacion {
  id: number;
  motivo: string;
  registradaEn: string;
  reportesAcumulados: number;
}

export interface ResumenSancion {
  establecimientoId: number;
  reportesValidados: number;
  umbral: number;
  amonestaciones: Amonestacion[];
}
