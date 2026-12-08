// SHELL · Coordinador estructural: layout, navegación global, sesión y montaje de microfrontends.
// No contiene lógica de negocio (esa vive en cada remote).
import { NavLink, Route, Routes, Link } from "react-router";
import { Alert } from "@portal/ui";
import { Inicio } from "./Inicio";
import { Estado } from "./Estado";
import { RemotoMontado } from "./RemotoMontado";
import { useEventosPortal } from "./useEventosPortal";

export function App() {
  const { sesion, aviso, cerrarAviso } = useEventosPortal();
  return (
    <>
      <header className="encabezado">
        <Link to="/" className="marca">poli<span>natación</span></Link>
        <span className="texto-sec" aria-live="polite">{sesion.autenticado ? `Hola, ${sesion.nombre}` : "Sin sesión"}</span>
      </header>
      <nav className="nav-global" aria-label="Secciones del portal">
        <NavLink to="/activar">Activar cuenta</NavLink>
        <NavLink to="/cuenta">Mi cuenta</NavLink>
        <NavLink to="/inscripciones">Inscripciones</NavLink>
        <NavLink to="/estado" className="nav-global__tecnico">Estado técnico</NavLink>
      </nav>
      {aviso && (
        <div className="aviso-global">
          <Alert tipo="info">
            {aviso} <button type="button" className="boton boton--enlace" onClick={cerrarAviso}>Cerrar</button>
          </Alert>
        </div>
      )}
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/activar/*" element={<RemotoMontado key="activacion" nombre="activacion" />} />
        <Route path="/cuenta/*" element={<RemotoMontado key="autogestion" nombre="autogestion" />} />
        <Route path="/inscripciones/*" element={<RemotoMontado key="inscripciones" nombre="inscripciones" />} />
        <Route path="/estado" element={<Estado />} />
        <Route path="*" element={<main className="contenedor"><h1>No encontramos esa página</h1><Link to="/">Volver al inicio</Link></main>} />
      </Routes>
    </>
  );
}
