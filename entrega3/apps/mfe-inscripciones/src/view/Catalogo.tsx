// VISTA · Catálogo de cursos. Solo pinta lo que le da el ViewModel.
// Leyes UX: Hick (filtro de 4 sedes y UNA acción por tarjeta), Fitts (botón de 48 px a todo el ancho de la tarjeta),
// Jakob (tarjetas y filtros tipo "chips" como en las apps de reservas que el usuario ya conoce).
import { Alert, Button } from "@portal/ui";
import { useInscripcionesViewModel } from "../viewmodel/useInscripcionesViewModel";

export function Catalogo() {
  const vm = useInscripcionesViewModel();
  return (
    <main className="contenedor contenedor--ancho">
      <h1>Inscripciones</h1>
      <p className="instruccion">Elige un curso y separa tu cupo. Los datos son ficticios.</p>

      <div className="chips" role="group" aria-label="Filtrar por sede">
        {vm.sedes.map((s) => (
          <button key={s} type="button" className="chip" aria-pressed={vm.sede === s} onClick={() => vm.elegirSede(s)}>{s}</button>
        ))}
      </div>

      {vm.aviso && <Alert tipo={vm.aviso.tipo}>{vm.aviso.texto}</Alert>}
      {vm.cargando && <p role="status">Cargando cursos…</p>}
      {vm.errorCarga && <Alert tipo="error">{vm.errorCarga}</Alert>}

      <section className="panel">
        {vm.cursos.map((c) => (
          <article key={c.id} className="tarjeta">
            <p className="texto-sec">{c.sede} · {c.nivel}</p>
            <h2>{c.nombre}</h2>
            <p>{c.horario}</p>
            <p className="texto-sec">{c.cupos === 1 ? "1 cupo disponible" : c.cupos > 1 ? `${c.cupos} cupos disponibles` : "Sin cupos"}</p>
            {c.accion === "inscribirse" && (
              <Button onClick={() => vm.inscribir(c.id)} cargando={c.inscribiendo} textoCargando="Inscribiendo…">Inscribirme</Button>
            )}
            {c.accion === "inscrito" && <p className="estado-ok">✓ Ya estás inscrito</p>}
            {c.accion === "sin-cupos" && <Button variante="secundario" disabled>Sin cupos</Button>}
          </article>
        ))}
      </section>
    </main>
  );
}
