import { navegarA } from "@portal/contratos";
import { Alert } from "@portal/ui";
import { Button } from "@portal/ui";
import { useIngresoViewModel } from "../viewmodel/useIngresoViewModel";

export function Ingreso() {
  const vm = useIngresoViewModel();
  return (
    <main className="contenedor">
      <h1>Ingresa a tu panel</h1>
      <p className="instruccion">Usa la misma cuenta de Google de la escuela (ingreso simulado en este prototipo).</p>
      {vm.error && <Alert tipo="error">{vm.error}</Alert>}
      <Button onClick={vm.ingresarConGoogle} cargando={vm.ingresando} textoCargando="Ingresando…">
        <span className="google" aria-hidden="true">G</span> Continuar con Google
      </Button>
      <p className="texto-sec" style={{ marginTop: 16 }}>¿Aún no activas tu cuenta? <a href="#" onClick={(e) => { e.preventDefault(); navegarA("activacion"); }}>Actívala aquí</a>.</p>
    </main>
  );
}
