// VIEWMODEL · Panel de autogestión. Expone la cuenta ya formateada para la Vista
// y los comandos "editar", "guardar", "restablecer" y "cerrar sesión".
import { useEffect, useState } from "react";
import { emitir } from "@portal/contratos";
import { useNavegacion } from "../navegacion";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ErrorApi } from "@portal/ui";
import { claveSchema, erroresPorCampo, recuperacionSchema } from "@portal/contratos";
import { cuentaService, type CuentaService } from "../model/cuentaService";

type Edicion = "ninguna" | "recuperacion" | "clave";
const FORM_INICIAL = { correo: "", celular: "", clave: "", confirmacion: "" };
export type CampoPanel = keyof typeof FORM_INICIAL;

export function enmascararCelular(cel: string): string {
  return cel.length === 10 ? `${cel.slice(0, 3)} *** ${cel.slice(-4)}` : cel;
}

export function usePanelViewModel(servicio: CuentaService = cuentaService) {
  const router = useNavegacion();
  const queryClient = useQueryClient();
  const [edicion, setEdicion] = useState<Edicion>("ninguna");
  const [form, setForm] = useState(FORM_INICIAL);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [aviso, setAviso] = useState<string | null>(null);

  // Estado de servidor: caché, carga y error los resuelve TanStack Query.
  const cuenta = useQuery({ queryKey: ["cuenta"], queryFn: servicio.obtener, retry: false });

  const sinSesion = cuenta.error instanceof ErrorApi && cuenta.error.estado === 401;
  useEffect(() => { if (sinSesion) router.replace("ingresar"); }, [sinSesion, router]);

  const errorGeneral = (e: unknown) =>
    setErrores({ general: e instanceof ErrorApi ? e.message : "No pudimos guardar. Intenta de nuevo." });

  const guardar = useMutation({
    mutationFn: servicio.actualizarRecuperacion,
    onSuccess: (c) => {
      queryClient.setQueryData(["cuenta"], c);
      setEdicion("ninguna");
      setAviso("Tus datos de recuperación quedaron actualizados.");
    },
    onError: errorGeneral,
  });
  const restablecer = useMutation({
    mutationFn: servicio.restablecerClave,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cuenta"] });
      setEdicion("ninguna");
      setForm(FORM_INICIAL);
      setAviso("Tu contraseña se cambió. Úsala la próxima vez que ingreses.");
    },
    onError: errorGeneral,
  });
  const salir = useMutation({
    mutationFn: servicio.cerrarSesion,
    onSuccess: () => {
      queryClient.clear();
      emitir("portal:sesion-cambiada", { autenticado: false });
      router.replace("ingresar");
    },
  });

  const c = cuenta.data;
  return {
    cargando: cuenta.isPending,
    errorCarga: cuenta.isError && !sinSesion ? "No pudimos cargar tu cuenta." : null,
    cuenta: c && {
      saludo: `Hola, ${c.nombre.split(" ")[0]}`,
      correo: c.correoCorporativo,
      activa: c.estado === "activa",
      estadoTexto: c.estado === "activa" ? "Cuenta activa" : c.estado === "bloqueada" ? "Cuenta bloqueada" : "Activación pendiente",
      detalle: `${c.sede} · ${c.rol}`,
      correoRecuperacion: c.recuperacion.correo || "Sin registrar",
      celularRecuperacion: c.recuperacion.celular ? enmascararCelular(c.recuperacion.celular) : "Sin registrar",
      ultimoCambio: c.ultimoCambioClave
        ? new Date(c.ultimoCambioClave).toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" })
        : "—",
    },
    edicion,
    form,
    errores,
    aviso,
    guardando: guardar.isPending || restablecer.isPending,

    editar(que: Edicion) {
      setAviso(null);
      setErrores({});
      setForm(que === "recuperacion" && c ? { ...FORM_INICIAL, ...c.recuperacion } : FORM_INICIAL);
      setEdicion(que);
    },
    cambiar(campo: CampoPanel, valor: string) {
      setForm((f) => ({ ...f, [campo]: campo === "celular" ? valor.replace(/\D/g, "") : valor }));
      setErrores(({ [campo]: _q, general: _g, ...resto }) => resto);
    },
    guardarRecuperacion() {
      const r = recuperacionSchema.safeParse({ correo: form.correo, celular: form.celular });
      if (!r.success) return setErrores(erroresPorCampo(r.error));
      guardar.mutate(r.data);
    },
    restablecerClave() {
      const r = claveSchema.safeParse({ clave: form.clave, confirmacion: form.confirmacion });
      if (!r.success) return setErrores(erroresPorCampo(r.error));
      restablecer.mutate(r.data);
    },
    cerrarSesion() { salir.mutate(); },
  };
}

export type PanelViewModel = ReturnType<typeof usePanelViewModel>;
