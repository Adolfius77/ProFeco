export function Estrellas({ valor }: { valor: number }) {
  const llenas = Math.round(valor);
  return (
    <span className="estrellas" role="img" aria-label={`${valor} de 5 estrellas`}>
      {'★'.repeat(llenas)}
      <span className="estrellas__vacias">{'★'.repeat(5 - llenas)}</span>
    </span>
  );
}
