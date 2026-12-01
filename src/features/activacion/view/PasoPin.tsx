"use client";
// VISTA · Paso 2. El único estado propio es de interfaz: si la ayuda está desplegada (useState local).
import { useState } from "react";
import { ActionBar } from "@/shared/ui/ActionBar";
import { Alert } from "@/shared/ui/Alert";
import { Button } from "@/shared/ui/Button";
import { PinInput } from "@/shared/ui/PinInput";
import type { PropsPaso } from "./tipos";

export function PasoPin({ vm, tituloRef }: PropsPaso) {
  const [ayudaAbierta, setAyudaAbierta] = useState(false); // revelación progresiva (Hick)
  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); vm.verificarPin(); }}>
      <h1 ref={tituloRef} tabIndex={-1}>Ingresa tu PIN</h1>
      <p className="instruccion">
        {vm.contexto ? `Hola, ${vm.contexto.nombre}. ` : ""}Te lo enviamos a {vm.contexto?.correoEnmascarado ?? "tu correo personal"}.
        Vence en {vm.contexto?.minutosVigencia ?? 10} minutos.
      </p>
      {vm.aviso && <Alert tipo="info">{vm.aviso}</Alert>}
      {vm.errores.general && <Alert tipo="error">{vm.errores.general}</Alert>}
      <PinInput valor={vm.valores.pin} onCambio={(v) => vm.cambiar("pin", v)} error={vm.errores.pin} />
      {!ayudaAbierta ? (
        <Button type="button" variante="enlace" onClick={() => setAyudaAbierta(true)}>¿No te llegó el PIN?</Button>
      ) : (
        <Alert tipo="info">
          Revisa la carpeta de spam. Si no está,{" "}
          <Button type="button" variante="enlace" onClick={vm.reenviarPin} cargando={vm.reenviando} textoCargando="Enviando…">
            envíame otro PIN
          </Button>
        </Alert>
      )}
      <ActionBar>
        <Button type="submit" cargando={vm.enviando} textoCargando="Verificando…">Verificar</Button>
        <Button type="button" variante="enlace" onClick={vm.volver}>Volver</Button>
      </ActionBar>
    </form>
  );
}
