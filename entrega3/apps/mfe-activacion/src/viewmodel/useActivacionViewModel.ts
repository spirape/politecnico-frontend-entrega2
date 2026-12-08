// VIEWMODEL · Toda la lógica de presentación del asistente vive aquí.
// Recibe intenciones de la Vista (cambiar, enviar, volver), consulta al Modelo
// y expone un estado listo para pintar. No contiene JSX ni estilos.
import { useEffect, useReducer, useRef, useState } from "react";
import { emitir } from "@portal/contratos";
import { useNavegacion } from "../navegacion";
import { useMutation } from "@tanstack/react-query";
import type { z } from "zod";
import { ErrorApi } from "@portal/ui";
import { flujo, numeroDePaso, PASOS, type Evento, type Paso, type PasoFormulario } from "../model/flujo";
import {
  claveSchema, documentoSchema, erroresPorCampo, pinSchema, recuperacionSchema,
} from "../model/schemas";
import { activacionService, type ActivacionService, type RespuestaIdentificacion } from "../model/activacionService";

const VALORES_INICIALES = { documento: "", pin: "", correo: "", celular: "", clave: "", confirmacion: "" };
export type CampoActivacion = keyof typeof VALORES_INICIALES;

export const TITULOS: Record<PasoFormulario, string> = {
  identificacion: "Identificación",
  pin: "Verificación",
  recuperacion: "Recuperación",
  clave: "Contraseña",
};

// Rutas RELATIVAS al dominio: el remote no sabe en qué URL lo montó el shell.
// Al terminar ("activa") no navega a otro dominio: emite un evento y el shell decide.
function urlDe(paso: Exclude<Paso, "activa">): string {
  return paso;
}

export function useActivacionViewModel(pasoUrl: string | undefined, servicio: ActivacionService = activacionService) {
  const router = useNavegacion();
  const [paso, despachar] = useReducer(flujo, "identificacion" as Paso);
  const [valores, setValores] = useState(VALORES_INICIALES);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [contexto, setContexto] = useState<RespuestaIdentificacion | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const navegacionPropia = useRef<Paso | null>(null);

  // --- URL <-> máquina de estados -------------------------------------------
  // La máquina manda. Retroceder con el botón "atrás" del navegador se permite;
  // adelantarse escribiendo la URL no (se corrige al último paso válido).
  useEffect(() => {
    if (pasoUrl === paso) { navegacionPropia.current = null; return; }
    if (navegacionPropia.current === paso) return; // navegación iniciada por este ViewModel
    const iUrl = PASOS.indexOf(pasoUrl as PasoFormulario);
    const iEstado = PASOS.indexOf(paso as PasoFormulario);
    if (iUrl >= 0 && iEstado >= 0 && iUrl < iEstado) despachar({ tipo: "VOLVER" });
    else if (paso === "activa") return;
    else router.replace(urlDe(paso));
  }, [paso, pasoUrl, router]);

  function avanzar(ev: Evento) {
    const siguiente = flujo(paso, ev);
    despachar(ev);
    setErrores({});
    navegacionPropia.current = siguiente;
    if (siguiente === "activa") {
      emitir("portal:sesion-cambiada", { autenticado: true });
      emitir("portal:cuenta-activada", { nombre: contexto?.nombre });
      return;
    }
    router.push(urlDe(siguiente));
  }

  const errorGeneral = (e: unknown) =>
    setErrores({ general: e instanceof ErrorApi ? e.message : "No pudimos conectarnos. Revisa tu conexión." });

  // --- Comandos hacia el Modelo (estado de servidor con TanStack Query) -------
  const identificar = useMutation({
    mutationFn: servicio.identificar,
    onSuccess: (r) => { setContexto(r); avanzar({ tipo: "DOC_VALIDO" }); },
    onError: errorGeneral,
  });
  const verificar = useMutation({
    mutationFn: servicio.verificarPin,
    onSuccess: () => avanzar({ tipo: "PIN_OK" }),
    onError: (e) => {
      if (e instanceof ErrorApi && e.codigo === "BLOQUEADO") return avanzar({ tipo: "BLOQUEO" });
      setValores((v) => ({ ...v, pin: "" }));
      setErrores({ pin: e instanceof ErrorApi ? e.message : "No pudimos verificar el PIN." });
    },
  });
  const reenviar = useMutation({
    mutationFn: servicio.reenviarPin,
    onSuccess: (r) => setAviso(`Te enviamos un nuevo PIN a ${r.correoEnmascarado}.`),
    onError: errorGeneral,
  });
  const recuperacion = useMutation({
    mutationFn: servicio.guardarRecuperacion,
    onSuccess: () => avanzar({ tipo: "GUARDADO" }),
    onError: errorGeneral,
  });
  const clave = useMutation({
    mutationFn: servicio.crearClave,
    onSuccess: () => avanzar({ tipo: "ACTIVADA" }),
    onError: errorGeneral,
  });

  /** Valida con el mismo esquema Zod del BFF; si falla, no llama a la red. */
  function validar<T>(schema: z.ZodType<T>, datos: unknown): T | null {
    const r = schema.safeParse(datos);
    if (!r.success) { setErrores(erroresPorCampo(r.error)); return null; }
    setErrores({});
    return r.data;
  }

  // --- API pública para la Vista ---------------------------------------------
  return {
    paso,
    numeroPaso: numeroDePaso(paso),
    totalPasos: PASOS.length,
    titulo: TITULOS[paso as PasoFormulario] ?? "",
    valores,
    errores,
    contexto,
    aviso,
    enviando: identificar.isPending || verificar.isPending || recuperacion.isPending || clave.isPending,
    reenviando: reenviar.isPending,
    reglasClave: [
      { texto: "12 caracteres o más", cumple: valores.clave.length >= 12 },
      { texto: "Una mayúscula", cumple: /[A-Z]/.test(valores.clave) },
      { texto: "Un número", cumple: /[0-9]/.test(valores.clave) },
    ],

    cambiar(campo: CampoActivacion, valor: string) {
      const limpio = campo === "pin" ? valor.replace(/\D/g, "").slice(0, 6)
        : campo === "documento" || campo === "celular" ? valor.replace(/[^\d]/g, "") : valor;
      setValores((v) => ({ ...v, [campo]: limpio }));
      setErrores(({ [campo]: _quitado, general: _g, ...resto }) => resto);
    },
    enviarDocumento() {
      const d = validar(documentoSchema, { documento: valores.documento });
      if (d) identificar.mutate(d);
    },
    verificarPin() {
      const d = validar(pinSchema, { pin: valores.pin });
      if (d) verificar.mutate(d);
    },
    reenviarPin() { reenviar.mutate(); },
    guardarRecuperacion() {
      const d = validar(recuperacionSchema, { correo: valores.correo, celular: valores.celular });
      if (d) recuperacion.mutate(d);
    },
    crearClave() {
      const d = validar(claveSchema, { clave: valores.clave, confirmacion: valores.confirmacion });
      if (d) clave.mutate(d);
    },
    volver() { avanzar({ tipo: "VOLVER" }); },
  };
}

export type ActivacionViewModel = ReturnType<typeof useActivacionViewModel>;
