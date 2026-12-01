"use client";
// VISTA · Contenedor del asistente. Solo conecta la URL con el ViewModel y elige qué paso pintar.
import { useEffect, useRef } from "react";
import { useParams } from "next/navigation";
import { Stepper } from "@/shared/ui/Stepper";
import { useActivacionViewModel } from "../viewmodel/useActivacionViewModel";
import { PasoIdentificacion } from "./PasoIdentificacion";
import { PasoPin } from "./PasoPin";
import { PasoRecuperacion } from "./PasoRecuperacion";
import { PasoClave } from "./PasoClave";
import { PasoBloqueado } from "./PasoBloqueado";

export function AsistenteActivacion() {
  const { paso: pasoUrl } = useParams<{ paso?: string }>();
  const vm = useActivacionViewModel(pasoUrl);
  const titulo = useRef<HTMLHeadingElement>(null);

  // Accesibilidad: al cambiar de paso, el foco va al título (el lector de pantalla lo anuncia).
  useEffect(() => { titulo.current?.focus(); }, [vm.paso]);

  return (
    <main className="contenedor">
      <div className="tarjeta-asistente">
        {vm.paso !== "bloqueado" && vm.paso !== "activa" && (
          <Stepper actual={vm.numeroPaso} total={vm.totalPasos} titulo={vm.titulo} />
        )}
        {vm.paso === "identificacion" && <PasoIdentificacion vm={vm} tituloRef={titulo} />}
        {vm.paso === "pin" && <PasoPin vm={vm} tituloRef={titulo} />}
        {vm.paso === "recuperacion" && <PasoRecuperacion vm={vm} tituloRef={titulo} />}
        {vm.paso === "clave" && <PasoClave vm={vm} tituloRef={titulo} />}
        {vm.paso === "bloqueado" && <PasoBloqueado tituloRef={titulo} />}
        {vm.paso === "activa" && <p role="status">¡Cuenta activada! Te llevamos a tu panel…</p>}
      </div>
    </main>
  );
}
