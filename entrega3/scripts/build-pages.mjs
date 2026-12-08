// Construye el sitio estático para GitHub Pages: cada microfrontend en su propia carpeta
// (como si lo publicara su equipo) y el shell en la raíz apuntando a ellos.
// Uso: REPO=politecnico-frontend-entrega2 node scripts/build-pages.mjs  → carpeta pages-dist/
import { execSync } from "node:child_process";
import { cpSync, rmSync, mkdirSync, copyFileSync, writeFileSync } from "node:fs";

const repo = process.env.REPO ?? "politecnico-frontend-entrega2";
const raiz = `/${repo}/`;
const remotos = ["mfe-activacion", "mfe-autogestion", "mfe-inscripciones"];
const salida = "pages-dist";

const sh = (cmd, env) => execSync(cmd, { stdio: "inherit", env: { ...process.env, ...env } });

rmSync(salida, { recursive: true, force: true });
mkdirSync(salida, { recursive: true });

for (const r of remotos) {
  sh(`npm run build -w apps/${r}`, { BASE: `${raiz}${r}/` });
  cpSync(`apps/${r}/dist`, `${salida}/${r}`, { recursive: true });
}

sh("npm run build -w apps/shell", {
  BASE: raiz,
  URL_MFE_ACTIVACION: `${raiz}mfe-activacion/`,
  URL_MFE_AUTOGESTION: `${raiz}mfe-autogestion/`,
  URL_MFE_INSCRIPCIONES: `${raiz}mfe-inscripciones/`,
});
cpSync("apps/shell/dist", salida, { recursive: true });
// GitHub Pages no conoce las rutas del SPA: 404.html = index.html para que /activar/pin funcione al recargar.
copyFileSync(`${salida}/index.html`, `${salida}/404.html`);
writeFileSync(`${salida}/.nojekyll`, "");
console.log(`Listo: ${salida}/ para publicar en https://<usuario>.github.io${raiz}`);
