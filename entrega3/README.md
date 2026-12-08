# Portal de cuentas · polinatación — Microfrontends (Entrega 3)

Prototipo de la **Entrega 3 de Arquitectura Front-End** (Maestría en Arquitectura de Software, Politécnico Grancolombiano).
Autor: Sebastián Pira Pejendino. El caso es ficticio: una escuela de natación, *polinatación*. Todos los datos son ficticios.

La arquitectura de las entregas 1 y 2 (MVVM por dominio) evoluciona a **microfrontends con composición en el cliente** (Module Federation):

| Pieza | Ruta | Qué hace |
|---|---|---|
| `apps/shell` | `/`, `/estado` | Host: navegación global, sesión, carga de remotes, respaldo ante fallos y métricas de carga |
| `apps/mfe-activacion` | `/activar/*` | F1: asistente de activación (MVVM de la Entrega 2) |
| `apps/mfe-autogestion` | `/cuenta/*` | F2: ingreso y panel de autogestión |
| `apps/mfe-inscripciones` | `/inscripciones/*` | Dominio nuevo: catálogo de cursos e inscripción |
| `packages/ui` | — | Sistema de diseño y tokens (Entrega 1) |
| `packages/contratos` | — | Contrato v1 de eventos entre microfrontends y esquemas Zod compartidos |
| `packages/bff-simulado` | — | BFF simulado en el navegador con MSW (mismas rutas `/api/*` de la Entrega 2) |

Reglas: un microfrontend no importa código de otro; se comunican solo con eventos (`portal:navegar`, `portal:cuenta-activada`, `portal:sesion-cambiada`, `portal:inscripcion-creada`). React, React Router y TanStack Query se comparten como *singleton* (`federation.shared.ts`).

## Cómo ejecutarlo

```bash
cd entrega3
npm install
npm run dev        # shell en http://localhost:5170 (remotes en 5171, 5172 y 5173)
npm test           # 24 pruebas (Vitest)
npm run build && npm run preview   # modo producción
```

Cada remote también funciona solo (modo independiente) en su puerto.

## Datos de demostración (ficticios)

- Activar cuenta: documento **1020304050**, PIN **482915**, celular 3001234567, contraseña `Natacion2026!`.
- Panel sin activar: en *Mi cuenta*, botón **Continuar con Google** (ingreso simulado como Carlos).
- Recargar la página reinicia los datos.
- En `/estado` se puede **simular la caída** de un remote para ver que el resto del portal sigue funcionando.

## Publicación

`.github/workflows/pages.yml` prueba, construye (`scripts/build-pages.mjs`) y publica en GitHub Pages. Cada microfrontend queda en su propia carpeta.
