import { Link } from "react-router";

// Página de inicio del shell: dos acciones principales (Hick) y un acceso secundario.
export function Inicio() {
  return (
    <main className="contenedor">
      <h1>Tu cuenta de la escuela</h1>
      <p className="instruccion">Correo, calendario de entrenamientos, Classroom y Drive en una sola cuenta.</p>
      <div className="opciones">
        <Link className="boton boton--primario" to="/activar">Activar mi cuenta</Link>
        <Link className="boton boton--secundario" to="/cuenta/ingresar">Ya la activé: ir a mi panel</Link>
      </div>
      <p className="texto-sec" style={{ marginTop: 24 }}>¿Buscas clases? <Link to="/inscripciones">Mira los cursos disponibles</Link>.</p>
    </main>
  );
}
