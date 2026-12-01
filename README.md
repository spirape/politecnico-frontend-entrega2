# Portal de cuentas · polinatación — Prototipo MVVM (Entrega 2)

Prototipo funcional de la **Entrega 2 de Arquitectura Front-End** (Maestría en Arquitectura de Software, Politécnico Grancolombiano).
Autor: Sebastián Pira Pejendino. Caso ficticio: escuela de natación *polinatación* (8 sedes, ~2.500 cuentas de Google Workspace).

Implementa con el patrón **MVVM** (Model–View–ViewModel) sobre React 19 + Next.js (App Router) + TypeScript:

- **F1 · Asistente de activación** en 4 pasos: documento → PIN de 6 dígitos → datos de recuperación → contraseña.
- **F2 · Panel de autogestión**: estado de la cuenta, actualizar datos de recuperación y restablecer contraseña.
- **BFF simulado** (`src/app/api/*`) con datos en memoria y sesión en cookie `HttpOnly`.

## Cómo ejecutarlo

Requisitos: Node.js 20.9 o superior (probado con Node 24) y npm.

```bash
npm install
npm run dev        # desarrollo en http://localhost:3000
# o, en modo producción:
npm run build && npm start
npm test           # pruebas unitarias (Vitest + Testing Library)
```

## Datos de demostración (ficticios)

| Caso | Dato |
|---|---|
| Activar cuenta (F1) | Documento **1020304050** (Andrea Rodríguez, Sede Norte) |
| PIN de verificación | **482915** (cualquier otro resta un intento; con 5 fallos el trámite se bloquea) |
| Celular de recuperación | 10 dígitos que empiecen por 3, p. ej. 3001234567 |
| Contraseña | 12+ caracteres, una mayúscula y un número, p. ej. `Natacion2026!` |
| Documento no registrado | p. ej. 1111111111 → "No encontramos ese documento" |
| Cuenta ya activa | Documento 1098765432 → "Esta cuenta ya está activa" |
| Panel (F2) sin activar | En `/ingresar`, botón **Continuar con Google** (ingreso simulado como Carlos Gómez) |

Los datos viven en memoria: **reinicia el servidor** para volver al estado inicial (por ejemplo, para activar de nuevo a Andrea).

## Estructura (MVVM por dominio)

```
src/
├── app/                         # rutas (App Router) y BFF
│   ├── activar/layout.tsx       # monta la Vista del asistente (persiste entre pasos)
│   ├── activar/[paso]/page.tsx  # el paso vive en la URL: /activar/pin
│   ├── panel/  ingresar/        # F2
│   └── api/                     # BFF simulado (route handlers)
├── features/
│   ├── activacion/
│   │   ├── model/               # MODELO: esquemas Zod, máquina de estados, servicio HTTP
│   │   ├── viewmodel/           # VIEWMODEL: useActivacionViewModel (hook)
│   │   └── view/                # VISTA: componentes de cada paso (sin lógica)
│   └── autogestion/
│       ├── model/  viewmodel/  view/
├── shared/
│   ├── ui/                      # sistema de diseño: Button, Field, PinInput, Stepper, ActionBar, Alert
│   ├── tokens/tokens.css        # tokens de diseño
│   └── lib/http.ts              # cliente del BFF
└── server/                      # datos en memoria y cookies del BFF simulado
tests/                           # pruebas de Modelo, ViewModels y una Vista
```

Regla de dependencias: **Vista → ViewModel → Modelo** (nunca al revés). La Vista no importa servicios ni hace `fetch`;
el ViewModel no contiene JSX; el Modelo no conoce React.

## Leyes UX visibles en el prototipo

- **Miller**: 4 pasos con indicador "Paso n de 4"; PIN en bloques 3 + 3.
- **Hick**: una sola acción principal por pantalla; panel con 3 tarjetas; la ayuda del PIN aparece solo si se pide.
- **Fitts**: botón principal de 48 px y ancho completo, fijo abajo en móvil; "Volver" separado de la acción principal.
- **Jakob**: campo de código de un solo uso (`autocomplete="one-time-code"`), "Continuar con Google", el logo lleva al inicio, errores junto al campo con ícono y texto.

## Alcance y simplificaciones

- No hay backend real ni envío de correos: el PIN de demostración es fijo.
- El ingreso con Google está simulado; en producción se resuelve con OpenID Connect en el BFF.
- El prototipo no despliega nada en la nube.
