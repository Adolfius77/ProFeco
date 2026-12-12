export function validarPrecio(valor: string): string | null {
  const texto = valor.trim();
  if (!texto) return 'Escribe el precio.';
  if (!/^\d+(\.\d{1,2})?$/.test(texto)) return 'Usa solo números, con máximo dos decimales.';
  const precio = Number(texto);
  if (!(precio > 0)) return 'El precio debe ser mayor a cero.';
  if (precio > 100000) return 'El precio es demasiado alto.';
  return null;
}
