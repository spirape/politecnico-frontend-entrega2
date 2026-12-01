// VISTA · Paso 1. Componente "tonto": pinta lo que el ViewModel expone y le reenvía las intenciones.
import { ActionBar } from "@/shared/ui/ActionBar";
import { Alert } from "@/shared/ui/Alert";
import { Button } from "@/shared/ui/Button";
import { Field } from "@/shared/ui/Field";
import type { PropsPaso } from "./tipos";

export function PasoIdentificacion({ vm, tituloRef }: PropsPaso) {
  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); vm.enviarDocumento(); }}>
      <h1 ref={tituloRef} tabIndex={-1}>Activa tu cuenta</h1>
      <p className="instruccion">Escribe tu número de documento. Te enviaremos un PIN a tu correo personal.</p>
      {vm.errores.general && <Alert tipo="error">{vm.errores.general}</Alert>}
      <Field
        id="documento" etiqueta="Número de documento" ayuda="Solo números, sin puntos." inputMode="numeric"
        autoComplete="off" value={vm.valores.documento} error={vm.errores.documento}
        onChange={(e) => vm.cambiar("documento", e.target.value)}
      />
      <ActionBar>
        <Button type="submit" cargando={vm.enviando} textoCargando="Buscando…">Continuar</Button>
      </ActionBar>
    </form>
  );
}
