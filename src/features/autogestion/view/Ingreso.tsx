"use client";
import Link from "next/link";
import { Alert } from "@/shared/ui/Alert";
import { Button } from "@/shared/ui/Button";
import { useIngresoViewModel } from "../viewmodel/useIngresoViewModel";

export function Ingreso() {
  const vm = useIngresoViewModel();
  return (
    <main className="contenedor">
      <h1>Ingresa a tu panel</h1>
      <p className="instruccion">Usa la misma cuenta de Google de la escuela (ingreso simulado en este prototipo).</p>
      {vm.error && <Alert tipo="error">{vm.error}</Alert>}
      <Button onClick={vm.ingresarConGoogle} cargando={vm.ingresando} textoCargando="Ingresando…">
        <span className="google" aria-hidden="true">G</span> Continuar con Google
      </Button>
      <p className="texto-sec" style={{ marginTop: 16 }}>¿Aún no activas tu cuenta? <Link href="/activar/identificacion">Actívala aquí</Link>.</p>
    </main>
  );
}
