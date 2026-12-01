import type { Metadata, Viewport } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "Portal de cuentas · polinatación",
  description: "Prototipo MVVM: activación y autogestión de cuentas (Entrega 2, Arquitectura Front-End).",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body>
        <header className="encabezado">
          <Link href="/" className="marca">poli<span>natación</span></Link>
        </header>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
