// VISTA · Paso 4. La lista de reglas se pinta en vivo desde el ViewModel (retroalimentación inmediata).
import { ActionBar } from "@/shared/ui/ActionBar";
import { Alert } from "@/shared/ui/Alert";
import { Button } from "@/shared/ui/Button";
import { Field } from "@/shared/ui/Field";
import type { PropsPaso } from "./tipos";

export function PasoClave({ vm, tituloRef }: PropsPaso) {
  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); vm.crearClave(); }}>
      <h1 ref={tituloRef} tabIndex={-1}>Crea tu contraseña</h1>
      <p className="instruccion">Con ella entrarás a tu correo, Classroom y Drive de la escuela.</p>
      {vm.errores.general && <Alert tipo="error">{vm.errores.general}</Alert>}
      <Field id="clave" etiqueta="Contraseña nueva" type="password" autoComplete="new-password"
        value={vm.valores.clave} error={vm.errores.clave} onChange={(e) => vm.cambiar("clave", e.target.value)} />
      <ul className="reglas" aria-label="Requisitos de la contraseña">
        {vm.reglasClave.map((r) => (
          <li key={r.texto} data-cumple={r.cumple}>{r.cumple ? "✓" : "○"} {r.texto}</li>
        ))}
      </ul>
      <Field id="confirmacion" etiqueta="Repite la contraseña" type="password" autoComplete="new-password"
        value={vm.valores.confirmacion} error={vm.errores.confirmacion}
        onChange={(e) => vm.cambiar("confirmacion", e.target.value)} />
      <ActionBar>
        <Button type="submit" cargando={vm.enviando} textoCargando="Activando…">Activar mi cuenta</Button>
        <Button type="button" variante="enlace" onClick={vm.volver}>Volver</Button>
      </ActionBar>
    </form>
  );
}
