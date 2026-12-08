import type { InputHTMLAttributes } from "react";

type Props = InputHTMLAttributes<HTMLInputElement> & { id: string; etiqueta: string; ayuda?: string; error?: string };

/** Campo accesible: label asociado, ayuda y error enlazados con aria-describedby; el error usa ícono + texto. */
export function Field({ id, etiqueta, ayuda, error, ...rest }: Props) {
  const ids = [ayuda && `${id}-ayuda`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className="campo">
      <label htmlFor={id}>{etiqueta}</label>
      {ayuda && <p id={`${id}-ayuda`} className="campo__ayuda">{ayuda}</p>}
      <input id={id} aria-invalid={Boolean(error)} aria-describedby={ids} {...rest} />
      {error && (
        <p id={`${id}-error`} className="campo__error" role="alert">
          <span aria-hidden="true">⚠</span> {error}
        </p>
      )}
    </div>
  );
}
