import type { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variante?: "primario" | "secundario" | "enlace";
  cargando?: boolean;
  textoCargando?: string;
};

/** Botón del sistema de diseño: impone 48 px de alto (token --tactil-min) y evita envíos dobles. */
export function Button({ variante = "primario", cargando, textoCargando = "Procesando…", children, ...rest }: Props) {
  return (
    <button className={`boton boton--${variante}`} disabled={cargando || rest.disabled} aria-busy={cargando} {...rest}>
      {cargando ? textoCargando : children}
    </button>
  );
}
