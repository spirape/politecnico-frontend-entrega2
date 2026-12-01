import Link from "next/link";

export default function Inicio() {
  return (
    <main className="contenedor">
      <h1>Tu cuenta de la escuela</h1>
      <p className="instruccion">Correo, calendario de entrenamientos, Classroom y Drive en una sola cuenta.</p>
      <div className="opciones">
        <Link className="boton boton--primario" href="/activar/identificacion">Activar mi cuenta</Link>
        <Link className="boton boton--secundario" href="/ingresar">Ya la activé: ir a mi panel</Link>
      </div>
    </main>
  );
}
