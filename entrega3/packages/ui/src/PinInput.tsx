type Props = { valor: string; onCambio: (v: string) => void; error?: string };

/** PIN de 6 dígitos mostrado en dos bloques de 3 (ley de Miller). Un solo input real con autocompletado one-time-code. */
export function PinInput({ valor, onCambio, error }: Props) {
  const casillas = Array.from({ length: 6 }, (_, i) => valor[i] ?? "");
  const casilla = (i: number) => (
    <span key={i} className={`pin__casilla ${i === valor.length ? "pin__casilla--activa" : ""}`}>{casillas[i]}</span>
  );
  return (
    <div className="campo">
      <label htmlFor="pin">PIN de 6 dígitos</label>
      <div className={`pin ${error ? "pin--error" : ""}`}>
        <span className="pin__grupo" aria-hidden="true">{[0, 1, 2].map(casilla)}</span>
        <span className="pin__guion" aria-hidden="true">–</span>
        <span className="pin__grupo" aria-hidden="true">{[3, 4, 5].map(casilla)}</span>
        <input
          id="pin" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={valor}
          aria-invalid={Boolean(error)} aria-describedby={error ? "pin-error" : undefined}
          onChange={(e) => onCambio(e.target.value)}
        />
      </div>
      {error && <p id="pin-error" className="campo__error" role="alert"><span aria-hidden="true">⚠</span> {error}</p>}
    </div>
  );
}
