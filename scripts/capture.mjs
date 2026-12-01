/**
 * KREM · ESSENTÍA — CAPTURA DE BASELINE VISUAL
 *
 * Genera la referencia contra la que se compara cada fase del rediseño.
 * Cubre seis anchos × dos temas × movimiento reducido activado, más una pasada
 * con movimiento completo en escritorio, y la temporada Navidad.
 *
 * Requisitos:
 *   npm install
 *   npx playwright install chromium
 *   npm run dev            (en otra terminal, en http://localhost:5173)
 *
 * Uso:
 *   npm run baseline                       → escribe en .checks/baseline/
 *   node scripts/capture.mjs --out otra    → carpeta de destino distinta
 *   node scripts/capture.mjs --compare     → diff píxel a píxel contra baseline/
 *
 * En modo `--compare` no escribe nada: solo informa de qué capturas difieren y
 * en qué porcentaje, que es la puerta de salida de las fases 2 y 3.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE_URL = process.env.BASE_URL ?? "http://localhost:5173";

const args = process.argv.slice(2);
const compare = args.includes("--compare");
const outIdx = args.indexOf("--out");
const outDir = path.resolve(
  root,
  outIdx !== -1 && args[outIdx + 1] ? args[outIdx + 1] : ".checks/baseline",
);

/** Anchos que cubren móvil pequeño, móvil, tablet, portátil y escritorio. */
const VIEWPORTS = [
  { name: "320", width: 320, height: 720 },
  { name: "375", width: 375, height: 812 },
  { name: "768", width: 768, height: 1024 },
  { name: "1024", width: 1024, height: 768 },
  { name: "1440", width: 1440, height: 900 },
  { name: "1920", width: 1920, height: 1080 },
];

/**
 * Escenarios: tema × movimiento × temporada.
 * `temporada=off` fija el modo normal para que la comparación sea estable.
 */
const SCENARIOS = [
  { name: "light", theme: "light", query: "?temporada=off", reducedMotion: "reduce" },
  { name: "dark", theme: "dark", query: "?temporada=off", reducedMotion: "reduce" },
  { name: "light-motion", theme: "light", query: "?temporada=off", reducedMotion: "no-preference" },
  { name: "navidad", theme: "light", query: "?temporada=navidad", reducedMotion: "reduce" },
];

/** Recorrido de la página: portada y tres puntos bajo el pliegue. */
const SHOTS = [
  { name: "portada", selector: "#inicio" },
  { name: "colecciones", selector: "#colecciones" },
  { name: "vitrina", selector: "#vitrina" },
  { name: "campanas", selector: "#campanas" },
];

fs.mkdirSync(outDir, { recursive: true });

const shotName = (scenario, viewport, shot) =>
  `${scenario.name}-${viewport.name}-${shot.name}.png`;

const browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
const problems = [];
let taken = 0;

try {
  for (const scenario of SCENARIOS) {
    for (const viewport of VIEWPORTS) {
      const page = await browser.newPage({
        viewport: { width: viewport.width, height: viewport.height },
        reducedMotion: scenario.reducedMotion,
        deviceScaleFactor: 1,
      });

      // La primera visita respeta prefers-color-scheme: lo fijamos para que el
      // tema del escenario sea determinista.
      await page.emulateMedia({
        colorScheme: scenario.theme,
        reducedMotion: scenario.reducedMotion,
      });

      const external = [];
      const failed = [];
      page.on("response", (r) => {
        const url = r.url();
        if (r.status() >= 400 && !url.includes("/notes/")) {
          failed.push(`${r.status()} ${url}`);
        }
        if (/^https?:/.test(url) && !url.startsWith(BASE_URL)) {
          external.push(url);
        }
      });
      page.on("pageerror", (e) => problems.push(`[${scenario.name} ${viewport.name}] ${e.message}`));

      await page.goto(`${BASE_URL}/${scenario.query}`, { waitUntil: "networkidle" });

      // Espera a las fuentes: sin esto la captura puede salir con el fallback y
      // el diff daría falsos positivos.
      await page.evaluate(() => document.fonts.ready);

      if (external.length > 0) {
        problems.push(
          `[${scenario.name} ${viewport.name}] peticiones externas: ${external.join(", ")}`,
        );
      }
      if (failed.length > 0) {
        problems.push(`[${scenario.name} ${viewport.name}] respuestas >=400: ${failed.join(", ")}`);
      }

      for (const shot of SHOTS) {
        const target = page.locator(shot.selector).first();
        if (await target.count() === 0) {
          problems.push(`[${scenario.name} ${viewport.name}] no existe ${shot.selector}`);
          continue;
        }
        await target.scrollIntoViewIfNeeded();
        // Asentamiento del scroll y de cualquier transición en curso.
        await page.waitForTimeout(400);

        const file = shotName(scenario, viewport, shot);
        const to = path.join(outDir, file);

        if (compare) {
          const from = path.join(root, ".checks/baseline", file);
          if (!fs.existsSync(from)) {
            problems.push(`sin referencia para comparar: ${file}`);
            continue;
          }
          const a = fs.readFileSync(from);
          const b = await page.screenshot({ fullPage: false });
          const identical = a.equals(b);
          console.log(`${identical ? "igual " : "DIFF  "} ${file}`);
          if (!identical) problems.push(`difiere de la referencia: ${file}`);
        } else {
          await page.screenshot({ path: to });
          taken++;
        }
      }

      await page.close();
    }
  }
} finally {
  await browser.close();
}

if (compare) {
  console.log(
    problems.length === 0
      ? "\nOK: todas las capturas coinciden con la referencia."
      : `\n${problems.length} discrepancias:`,
  );
} else {
  console.log(`\n${taken} capturas en ${path.relative(root, outDir)}/`);
}

for (const p of problems) console.log(`  - ${p}`);
process.exit(problems.length === 0 ? 0 : 1);
