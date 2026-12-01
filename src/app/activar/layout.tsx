import type { ReactNode } from "react";
import { AsistenteActivacion } from "@/features/activacion/view/AsistenteActivacion";

// El layout persiste entre /activar/identificacion, /activar/pin, ... por eso el
// ViewModel (y su máquina de estados) no se reinicia al cambiar de paso.
export default function LayoutActivacion({ children }: { children: ReactNode }) {
  return (
    <>
      <AsistenteActivacion />
      {children}
    </>
  );
}
