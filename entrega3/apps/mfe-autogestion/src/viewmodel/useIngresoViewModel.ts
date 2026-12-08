// VIEWMODEL · Ingreso simulado con Google (en producción: OpenID Connect en el BFF).
import { emitir } from "@portal/contratos";
import { useNavegacion } from "../navegacion";
import { useMutation } from "@tanstack/react-query";
import { llamarBff } from "@portal/ui";

export function useIngresoViewModel() {
  const router = useNavegacion();
  const ingreso = useMutation({
    mutationFn: () => llamarBff<{ ok: true }>("/api/sesion", { method: "POST" }),
    onSuccess: () => {
      emitir("portal:sesion-cambiada", { autenticado: true });
      router.push("panel");
    },
  });
  return {
    ingresando: ingreso.isPending,
    error: ingreso.isError ? "No pudimos iniciar sesión. Intenta de nuevo." : null,
    ingresarConGoogle: () => ingreso.mutate(),
  };
}
