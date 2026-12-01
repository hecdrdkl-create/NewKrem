import fs from "fs";
import path from "path";
import type { IncomingMessage, ServerResponse } from "http";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// El empaquetado en un único HTML queda fuera del flujo por defecto y solo se
// activa con SINGLE_FILE=1, para no bloquear el code-splitting.
const singleFile = process.env.SINGLE_FILE === "1";

/** Nombre de paquete de un id de Rollup, o null si no viene de node_modules. */
function pkgOf(id: string): string | null {
  const marker = "node_modules/";
  const at = id.lastIndexOf(marker);
  if (at === -1) return null;
  const rest = id.slice(at + marker.length);
  const parts = rest.split("/");
  const first = parts[0];
  if (first === undefined) return null;
  // Paquetes con scope: el nombre son los dos primeros segmentos (@org/pkg).
  if (first.startsWith("@")) {
    const second = parts[1];
    return second === undefined ? null : `${first}/${second}`;
  }
  return first;
}

/**
 * Chunks separados para las librerías de movimiento y para React.
 * Solo aplica en el build normal: en modo single-file el plugin necesita
 * `inlineDynamicImports` y ambas opciones son mutuamente excluyentes.
 */
function manualChunks(id: string): string | undefined {
  const pkg = pkgOf(id);
  if (!pkg) return undefined;

  if (pkg === "gsap") return "gsap";
  if (pkg === "lenis") return "lenis";
  if (pkg === "motion" || pkg === "motion-dom" || pkg === "motion-utils" || pkg === "framer-motion") {
    return "motion";
  }
  // react, react-dom y scheduler tienen que viajar juntos: separar el reconciler
  // de react-dom rompe el orden de inicialización de los módulos.
  if (pkg === "react" || pkg === "react-dom" || pkg === "scheduler") return "react";

  return undefined;
}

/**
 * Solo los slugs generados por `slugifyNote`: minúsculas, cifras y guiones, sin
 * barras ni puntos extra. Esa forma cierra de raíz cualquier recorrido de ruta
 * (`/notes/../../x` no la cumple) antes de tocar el disco.
 */
const RUTA_NOTA = /^\/notes\/[a-z0-9-]+\.webp$/;

/**
 * `/notes/<slug>.webp` debe responder con el estado REAL del disco.
 *
 * Sin este middleware, el fallback de SPA de Vite contesta 200 `text/html` con
 * el índice para cualquier nota ausente: un 200 que oculta a monitores y a las
 * herramientas de auditoría que la fotografía no existe. Con él, una nota sin
 * foto responde 404 de verdad —que es lo que el medallón botánico espera para
 * pintarse— y una nota con foto (las que aporte `NOTE_IMAGE_OVERRIDES` en
 * `public/notes/`) pasa intacta al servidor de estáticos.
 */
function notasReales(): Plugin {
  const middleware = (
    req: IncomingMessage,
    res: ServerResponse,
    next: () => void,
  ) => {
    const url = (req.url ?? "").split("?")[0] ?? "";
    if (!url.startsWith("/notes/")) return next();
    if (RUTA_NOTA.test(url) && fs.existsSync(path.join(__dirname, "public", url))) {
      return next();
    }
    const valido = RUTA_NOTA.test(url);
    res.statusCode = valido ? 404 : 400;
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.end(
      valido
        ? `404: ${url} no existe. El medallón botánico es el estado por defecto; las fotos se añaden en public/notes/ vía NOTE_IMAGE_OVERRIDES.`
        : "400: la ruta de nota solo admite slugs con minúsculas, cifras y guiones.",
    );
  };
  return {
    name: "krem-notas-reales",
    // Cuerpo de bloque a propósito: si el gancho DEVUELVE una función, Vite la
    // trata como post-hook y la invoca con el servidor como argumento.
    configureServer(servidor) {
      servidor.middlewares.use(middleware);
    },
    configurePreviewServer(servidor) {
      servidor.middlewares.use(middleware);
    },
  };
}

/**
 * URL absoluta de la tarjeta social.
 *
 * Open Graph y las tarjetas de X exigen URL **absoluta** en `og:image` y
 * `twitter:image`: con la ruta relativa a la raíz los rastreadores no resuelven
 * la imagen y la tarjeta sale vacía. El dominio no se puede hardcodear sin
 * inventarlo, así que se toma del entorno en el build —`KREM_SITE_URL`, con
 * `SITE_URL` como alias habitual de despliegue— y se aplica también a `og:url`.
 *
 * Sin esa variable el HTML conserva la ruta relativa y el build **avisa**: es un
 * estado conocido y documentado (§5.7.7 de docs/design-system.md), no un fallo
 * silencioso. En dev no se toca nada (`apply: "build"`).
 */
function tarjetaSocial(): Plugin {
  const base = (process.env.KREM_SITE_URL ?? process.env.SITE_URL ?? "").replace(/\/+$/, "");
  return {
    name: "krem-tarjeta-social",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler(html) {
        if (!base) {
          console.warn(
            "[og] KREM_SITE_URL sin definir: og:image, og:url y twitter:image quedan " +
              "relativos a la raíz y las redes no pintarán la tarjeta social.",
          );
          return html;
        }
        return html
          // `replace` con /g, no `replaceAll`: el `lib` del tsconfig es ES2020 y
          // `String.prototype.replaceAll` es ES2021.
          .replace(/content="\/og\/essentia-og\.jpg"/g, `content="${base}/og/essentia-og.jpg"`)
          .replace(
            '<meta property="og:locale" content="es_HN" />',
            `<meta property="og:locale" content="es_HN" />\n    <meta property="og:url" content="${base}/" />`,
          );
      },
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [notasReales(), tarjetaSocial(), react(), tailwindcss(), ...(singleFile ? [viteSingleFile()] : [])],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  build: {
    target: "es2020",
    rollupOptions: {
      output: singleFile ? undefined : { manualChunks },
    },
  },
  server: {
    host: true,
    // La vista previa se sirve a través de un host proxy externo; sin esto Vite
    // responde 403 "Blocked request. This host ... is not allowed".
    allowedHosts: true,
  },
  preview: {
    host: true,
    allowedHosts: true,
  },
});
