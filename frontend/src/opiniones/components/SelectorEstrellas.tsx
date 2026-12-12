interface SelectorEstrellasProps {
  valor: number;
  alCambiar: (estrellas: number) => void;
  error?: string;
}

export function SelectorEstrellas({ valor, alCambiar, error }: SelectorEstrellasProps) {
  return (
    <fieldset className="filtros" id="estrellas" aria-invalid={Boolean(error)} aria-describedby={error ? 'estrellas-error' : undefined}>
      <legend className="campo__leyenda">Calificación</legend>
      {[1, 2, 3, 4, 5].map((n) => (
        <label key={n} className={`filtro ${valor === n ? 'filtro--activo' : ''}`}>
          <input type="radio" name="estrellas" value={n} checked={valor === n} onChange={() => alCambiar(n)} />
          <span aria-hidden="true">{'★'.repeat(n)}</span>
          <span className="sr-only">{n === 1 ? '1 estrella' : `${n} estrellas`}</span>
        </label>
      ))}
      {error && (
        <p id="estrellas-error" className="campo__error">
          {error}
        </p>
      )}
    </fieldset>
  );
}
