// Gobernanza de dependencias compartidas (una sola fuente para shell y remotes).
// singleton: React, React DOM, React Router y TanStack Query se cargan UNA vez en la página,
// aunque cada microfrontend se construya y despliegue por separado. Así se evita duplicar
// librerías (riesgo señalado en la lectura de la Unidad 4) y que haya dos contextos de router.
export const compartidos = {
  react: { singleton: true, requiredVersion: "^19.0.0" },
  "react-dom": { singleton: true, requiredVersion: "^19.0.0" },
  "react-router": { singleton: true, requiredVersion: "^7.0.0" },
  "@tanstack/react-query": { singleton: true, requiredVersion: "^5.0.0" },
};
