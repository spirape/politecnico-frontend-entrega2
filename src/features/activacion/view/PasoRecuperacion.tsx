// VISTA · Paso 3.
import { ActionBar } from "@/shared/ui/ActionBar";
import { Alert } from "@/shared/ui/Alert";
import { Button } from "@/shared/ui/Button";
import { Field } from "@/shared/ui/Field";
import type { PropsPaso } from "./tipos";

export function PasoRecuperacion({ vm, tituloRef }: PropsPaso) {
  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); vm.guardarRecuperacion(); }}>
      <h1 ref={tituloRef} tabIndex={-1}>Datos de recuperación</h1>
      <p className="instruccion">Los usaremos solo si olvidas tu contraseña.</p>
      {vm.errores.general && <Alert tipo="error">{vm.errores.general}</Alert>}
      <Field id="correo" etiqueta="Correo personal" type="email" autoComplete="email" placeholder="nombre@correo.com"
        value={vm.valores.correo} error={vm.errores.correo} onChange={(e) => vm.cambiar("correo", e.target.value)} />
      <Field id="celular" etiqueta="Celular" ayuda="10 dígitos, empieza por 3." inputMode="tel" autoComplete="tel-national"
        value={vm.valores.celular} error={vm.errores.celular} onChange={(e) => vm.cambiar("celular", e.target.value)} />
      <ActionBar>
        <Button type="submit" cargando={vm.enviando} textoCargando="Guardando…">Continuar</Button>
        <Button type="button" variante="enlace" onClick={vm.volver}>Volver</Button>
      </ActionBar>
    </form>
  );
}
