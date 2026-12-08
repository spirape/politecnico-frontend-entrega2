// Monta un microfrontend con dos protecciones:
// 1) Suspense mientras se descarga su remoteEntry.js.
// 2) Límite de error: si el remote no carga o falla al pintar, solo esa zona muestra un
//    mensaje de respaldo; la navegación y los demás dominios siguen funcionando.
import { Component, lazy, Suspense, useState, type ComponentType, type LazyExoticComponent, type ReactNode } from "react";
import { Alert, Button } from "@portal/ui";
import { cargarRemoto, generacion, REMOTOS, type NombreRemoto } from "./registro";

class LimiteDeError extends Component<{ respaldo: (error: Error) => ReactNode; children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  render() { return this.state.error ? this.props.respaldo(this.state.error) : this.props.children; }
}

// Caché de componentes perezosos FUERA de React: si se crearan dentro del render (useMemo),
// una navegación en transición que se suspende volvería a crear el lazy en cada reintento
// y nunca terminaría de cargar.
const perezosos = new Map<string, LazyExoticComponent<ComponentType>>();
function perezoso(nombre: NombreRemoto, intento: number) {
  const clave = `${nombre}:${generacion(nombre)}:${intento}`;
  let c = perezosos.get(clave);
  if (!c) {
    c = lazy(() => cargarRemoto(nombre));
    perezosos.set(clave, c);
  }
  return c;
}

export function RemotoMontado({ nombre }: { nombre: NombreRemoto }) {
  const [intento, setIntento] = useState(0);
  // React.lazy guarda la promesa (también si falló); "Reintentar" usa una clave nueva.
  const Remoto = perezoso(nombre, intento);
  const r = REMOTOS[nombre];

  return (
    <LimiteDeError
      key={intento}
      respaldo={(error) => (
        <main className="contenedor" data-respaldo={nombre}>
          <h1>{r.titulo}</h1>
          <Alert tipo="error">
            Esta sección no está disponible en este momento. El resto del portal sigue funcionando.
            <br /><span className="texto-sec">Detalle técnico: {error.message}</span>
          </Alert>
          <Button variante="secundario" onClick={() => setIntento((i) => i + 1)}>Reintentar</Button>
        </main>
      )}
    >
      <Suspense fallback={<main className="contenedor"><p role="status">Cargando {r.titulo.toLowerCase()}…</p></main>}>
        <Remoto />
      </Suspense>
    </LimiteDeError>
  );
}
