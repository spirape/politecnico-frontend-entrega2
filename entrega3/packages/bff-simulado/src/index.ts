// Arranque del BFF simulado. Lo llama el shell (o un remote cuando corre solo).
// `urlWorker` apunta a mockServiceWorker.js publicado junto a la app (respeta el `base` de Vite).
import { setupWorker } from "msw/browser";
import { handlers } from "./handlers";

let arranque: Promise<unknown> | null = null;

export function iniciarBffSimulado(urlWorker: string): Promise<unknown> {
  arranque ??= setupWorker(...handlers).start({
    serviceWorker: { url: urlWorker },
    onUnhandledRequest: "bypass",
    quiet: true,
  });
  return arranque;
}

export { reiniciarDatos } from "./datos";
