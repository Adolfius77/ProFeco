export type Rol = 'CONSUMIDOR' | 'ESTABLECIMIENTO' | 'PROFECO';

export interface Credenciales {
  correo: string;
  contrasena: string;
}

export interface DatosRegistro {
  nombre: string;
  correo: string;
  contrasena: string;
}

export interface RespuestaLogin {
  token: string;
  rol: Rol;
  nombre: string;
  establecimientoId: number | null;
}

export interface Sesion {
  token: string;
  rol: Rol;
  nombre: string;
  establecimientoId: number | null;
  expiraEn: number;
}
