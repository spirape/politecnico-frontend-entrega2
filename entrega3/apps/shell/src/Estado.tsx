// Panel técnico del shell (evidencia para la demo): qué remote atiende cada dominio, de dónde
// se descargó, cuánto tardó y si falló. Permite simular la caída de un remote.
import { useEffect, useReducer } from "react";
import { Button } from "@portal/ui";
import { VERSION_CONTRATO } from "@portal/contratos";
import { medicion, REMOTOS, remotosCaidos, simularCaida, suscribirMediciones, type NombreRemoto } from "./registro";

export function Estado() {
  const [, refrescar] = useReducer((x: number) => x + 1, 0);
  useEffect(() => suscribirMediciones(refrescar), []);
  const caidos = remotosCaidos();

  return (
    <main className="contenedor contenedor--ancho">
      <h1>Estado técnico del portal</h1>
      <p className="instruccion">
        Composición en el cliente con Module Federation. Contrato de eventos v{VERSION_CONTRATO}. Las mediciones se toman cuando
        cada microfrontend se carga por primera vez en esta pestaña.
      </p>
      <div className="tabla-scroll">
        <table className="tabla">
          <thead>
            <tr><th>Microfrontend</th><th>Dominio</th><th>Ruta</th><th>Equipo (hipotético)</th><th>Estado</th><th>Carga</th><th>Demo</th></tr>
          </thead>
          <tbody>
            {(Object.keys(REMOTOS) as NombreRemoto[]).map((n) => {
              const r = REMOTOS[n];
              const m = medicion(n);
              const caido = caidos.includes(n);
              return (
                <tr key={n}>
                  <td><code>{r.modulo}</code></td>
                  <td>{r.titulo}</td>
                  <td><code>{r.ruta}</code></td>
                  <td>{r.equipo}</td>
                  <td data-estado={m.estado}>{m.estado}{m.simulado ? " (simulado)" : ""}</td>
                  <td>{m.ms !== undefined ? `${m.ms} ms` : "—"}</td>
                  <td>
                    <Button variante="enlace" onClick={() => simularCaida(n, !caido)}>
                      {caido ? "Restablecer" : "Simular caída"}
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="texto-sec">
        «Simular caída» hace que el shell falle a propósito al cargar ese remote (solo en esta pestaña), para mostrar que el resto del
        portal sigue funcionando. Para ver la carga real de cada <code>remoteEntry.js</code>, abre las herramientas de desarrollo → Red.
      </p>
    </main>
  );
}
