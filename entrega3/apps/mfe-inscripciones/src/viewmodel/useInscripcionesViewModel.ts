// VIEWMODEL · Catálogo de cursos e inscripción (mismo patrón MVVM de la Entrega 2,
// ahora DENTRO de un microfrontend). No contiene JSX.
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ErrorApi } from "@portal/ui";
import { emitir, navegarA } from "@portal/contratos";
import { accionDe, filtrarPorSede, SEDES, type FiltroSede } from "../model/filtros";
import { cursosService, type CursosService } from "../model/cursosService";

export function useInscripcionesViewModel(servicio: CursosService = cursosService) {
  const queryClient = useQueryClient();
  const [sede, setSede] = useState<FiltroSede>("Todas");
  const [aviso, setAviso] = useState<{ tipo: "exito" | "error"; texto: string } | null>(null);

  const cursos = useQuery({ queryKey: ["cursos"], queryFn: servicio.listar });

  const inscripcion = useMutation({
    mutationFn: servicio.inscribir,
    onSuccess: (r) => {
      queryClient.invalidateQueries({ queryKey: ["cursos"] });
      setAviso({ tipo: "exito", texto: `Quedaste inscrito en «${r.curso}».` });
      // Evento de negocio: otros dominios (p. ej. pagos, a futuro) pueden reaccionar sin conocer este código.
      emitir("portal:inscripcion-creada", { cursoId: r.cursoId, curso: r.curso });
    },
    onError: (e) => {
      if (e instanceof ErrorApi && e.estado === 401) {
        // Sin sesión: este dominio no sabe dónde se ingresa; se lo pide al shell.
        navegarA("cuenta", "inscripciones-requiere-sesion");
        return;
      }
      setAviso({ tipo: "error", texto: e instanceof ErrorApi ? e.message : "No pudimos inscribirte. Intenta de nuevo." });
    },
  });

  const lista = cursos.data ? filtrarPorSede(cursos.data, sede) : [];
  return {
    cargando: cursos.isPending,
    errorCarga: cursos.isError ? "No pudimos cargar los cursos." : null,
    sedes: SEDES,
    sede,
    aviso,
    cursos: lista.map((c) => ({ ...c, accion: accionDe(c), inscribiendo: inscripcion.isPending && inscripcion.variables === c.id })),
    elegirSede(s: FiltroSede) { setSede(s); setAviso(null); },
    inscribir(cursoId: string) { setAviso(null); inscripcion.mutate(cursoId); },
  };
}

export type InscripcionesViewModel = ReturnType<typeof useInscripcionesViewModel>;
