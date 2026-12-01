"use client";
// VISTA · Panel de autogestión: tres tarjetas (ley de Hick). Toda decisión vive en usePanelViewModel.
import { useSearchParams } from "next/navigation";
import { Alert } from "@/shared/ui/Alert";
import { Button } from "@/shared/ui/Button";
import { Field } from "@/shared/ui/Field";
import { usePanelViewModel } from "../viewmodel/usePanelViewModel";

export function PanelAutogestion() {
  const vm = usePanelViewModel();
  const bienvenida = useSearchParams().get("bienvenida") === "1";

  if (vm.cargando) return <main className="contenedor"><p role="status">Cargando tu cuenta…</p></main>;
  if (vm.errorCarga || !vm.cuenta) return <main className="contenedor"><Alert tipo="error">{vm.errorCarga ?? "Redirigiendo…"}</Alert></main>;
  const c = vm.cuenta;

  return (
    <main className="contenedor contenedor--ancho">
      <h1>{c.saludo}</h1>
      <p className="instruccion">{c.correo}</p>
      {bienvenida && !vm.aviso && <Alert tipo="exito">Tu cuenta quedó activa. Ya puedes usar tu correo de la escuela.</Alert>}
      {vm.aviso && <Alert tipo="exito">{vm.aviso}</Alert>}

      <section className="panel" aria-label="Autogestión de la cuenta">
        <article className="tarjeta">
          <h2>Estado de la cuenta</h2>
          <p className={c.activa ? "estado-ok" : "estado-pend"}>{c.activa ? "✓" : "⚠"} {c.estadoTexto}</p>
          <p className="texto-sec">{c.detalle}</p>
        </article>

        <article className="tarjeta">
          <h2>Datos de recuperación</h2>
          {vm.edicion !== "recuperacion" ? (
            <>
              <p>{c.correoRecuperacion}</p>
              <p>{c.celularRecuperacion}</p>
              <Button variante="secundario" onClick={() => vm.editar("recuperacion")}>Actualizar</Button>
            </>
          ) : (
            <form noValidate onSubmit={(e) => { e.preventDefault(); vm.guardarRecuperacion(); }}>
              {vm.errores.general && <Alert tipo="error">{vm.errores.general}</Alert>}
              <Field id="p-correo" etiqueta="Correo personal" type="email" value={vm.form.correo}
                error={vm.errores.correo} onChange={(e) => vm.cambiar("correo", e.target.value)} />
              <Field id="p-celular" etiqueta="Celular" inputMode="tel" value={vm.form.celular}
                error={vm.errores.celular} onChange={(e) => vm.cambiar("celular", e.target.value)} />
              <Button type="submit" cargando={vm.guardando} textoCargando="Guardando…">Guardar</Button>
              <Button type="button" variante="enlace" onClick={() => vm.editar("ninguna")}>Cancelar</Button>
            </form>
          )}
        </article>

        <article className="tarjeta">
          <h2>Contraseña</h2>
          {vm.edicion !== "clave" ? (
            <>
              <p className="texto-sec">Último cambio: {c.ultimoCambio}</p>
              <Button variante="secundario" onClick={() => vm.editar("clave")}>Restablecer</Button>
            </>
          ) : (
            <form noValidate onSubmit={(e) => { e.preventDefault(); vm.restablecerClave(); }}>
              {vm.errores.general && <Alert tipo="error">{vm.errores.general}</Alert>}
              <Field id="p-clave" etiqueta="Contraseña nueva" type="password" autoComplete="new-password"
                value={vm.form.clave} error={vm.errores.clave} onChange={(e) => vm.cambiar("clave", e.target.value)} />
              <Field id="p-confirmacion" etiqueta="Repite la contraseña" type="password" autoComplete="new-password"
                value={vm.form.confirmacion} error={vm.errores.confirmacion}
                onChange={(e) => vm.cambiar("confirmacion", e.target.value)} />
              <Button type="submit" cargando={vm.guardando} textoCargando="Guardando…">Cambiar contraseña</Button>
              <Button type="button" variante="enlace" onClick={() => vm.editar("ninguna")}>Cancelar</Button>
            </form>
          )}
        </article>
      </section>

      <p style={{ marginTop: 24 }}>
        <Button variante="enlace" onClick={vm.cerrarSesion}>Cerrar sesión</Button>
      </p>
    </main>
  );
}
