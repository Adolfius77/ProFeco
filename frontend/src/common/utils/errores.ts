export function mensajeDeError(error: unknown, porDefecto = 'Ocurrió un problema. Inténtalo de nuevo.'): string {
  return error instanceof Error && error.message ? error.message : porDefecto;
}
