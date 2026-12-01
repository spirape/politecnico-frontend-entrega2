import Link from "next/link";
import type { RefObject } from "react";
import { Alert } from "@/shared/ui/Alert";

export function PasoBloqueado({ tituloRef }: { tituloRef: RefObject<HTMLHeadingElement | null> }) {
  return (
    <>
      <h1 ref={tituloRef} tabIndex={-1}>Trámite bloqueado</h1>
      <Alert tipo="error">Superaste los 5 intentos de PIN. Por seguridad, acércate a la secretaría de tu sede.</Alert>
      <Link href="/">Volver al inicio</Link>
    </>
  );
}
