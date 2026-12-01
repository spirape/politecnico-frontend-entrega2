"use client";
// VIEWMODEL · Ingreso simulado con Google (en producción: OpenID Connect en el BFF).
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { llamarBff } from "@/shared/lib/http";

export function useIngresoViewModel() {
  const router = useRouter();
  const ingreso = useMutation({
    mutationFn: () => llamarBff<{ ok: true }>("/api/sesion", { method: "POST" }),
    onSuccess: () => router.push("/panel"),
  });
  return {
    ingresando: ingreso.isPending,
    error: ingreso.isError ? "No pudimos iniciar sesión. Intenta de nuevo." : null,
    ingresarConGoogle: () => ingreso.mutate(),
  };
}
