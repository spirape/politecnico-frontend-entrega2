type Props = { actual: number; total: number; titulo: string };

/** Indicador de progreso "Paso n de 4" (ley de Miller: el usuario sabe cuánto falta). */
export function Stepper({ actual, total, titulo }: Props) {
  return (
    <div className="stepper">
      <div className="stepper__barras" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={actual}
        aria-label={`Paso ${actual} de ${total}`}>
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={`stepper__barra ${i < actual ? "stepper__barra--hecha" : ""}`} />
        ))}
      </div>
      <p className="stepper__texto">Paso {actual} de {total} · {titulo}</p>
    </div>
  );
}
