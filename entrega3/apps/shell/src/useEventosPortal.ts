// El shell es el único que escucha los eventos de navegación y sesión y decide qué hacer.
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { escuchar, type EstadoSesion } from "@portal/contratos";
import { llamarBff } from "@portal/ui";
import { RUTA_DE } from "./destinos";

export function useEventosPortal() {
  const navigate = useNavigate();
  const [sesion, setSesion] = useState<EstadoSesion>({ autenticado: false, nombre: null });
  const [aviso, setAviso] = useState<string | null>(null);

  useEffect(() => {
    const refrescarSesion = () =>
      llamarBff<EstadoSesion>("/api/sesion").then(setSesion).catch(() => setSesion({ autenticado: false, nombre: null }));
    refrescarSesion();

    const fuera = [
      escuchar("portal:navegar", ({ destino, motivo }) => {
        if (motivo === "inscripciones-requiere-sesion") setAviso("Ingresa con tu cuenta para inscribirte en un curso.");
        navigate(RUTA_DE[destino]);
      }),
      escuchar("portal:sesion-cambiada", () => refrescarSesion()),
      escuchar("portal:cuenta-activada", () => navigate(`${RUTA_DE.panel}?bienvenida=1`)),
      escuchar("portal:inscripcion-creada", ({ curso }) => setAviso(`Inscripción registrada: ${curso}.`)),
    ];
    return () => fuera.forEach((f) => f());
  }, [navigate]);

  return { sesion, aviso, cerrarAviso: () => setAviso(null) };
}
