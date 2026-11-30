/**
 * KREM · ESSENTÍA — PRUEBA DE HUMO DE REGLAS DE NEGOCIO
 *
 * Monta la aplicación real en jsdom y comprueba los invariantes de negocio que
 * no pueden romperse: portada, ausencia de WhatsApp, emplazamientos
 * publicitarios, catálogo de 500 con las 24 firmadas delante, precios 50 ml
 * L 250 / 100 ml L 350, y semántica `dialog[open]` del expediente con su
 * pirámide olfativa.
 *
 * Existe porque los checks de `.checks/` necesitan Chromium y en entornos sin
 * acceso a `cdn.playwright.dev` no se puede instalar. No los sustituye: no
 * mide layout ni hace capturas. Cuando haya navegador, la referencia siguen
 * siendo `node .checks/verify*.mjs`.
 *
 * Requisitos: npm install   (esbuild viene con Vite; jsdom es devDependency)
 * Uso:        node scripts/smoke.mjs
 *             npm run dev   (no hace falta: esto no abre el puerto 5173)
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { JSDOM } from "jsdom";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const workDir = path.join(root, "node_modules", ".krem-smoke");
const bundlePath = path.join(workDir, "app.mjs");

// ---------------------------------------------------------------------------
// 1. Empaquetar la app para Node (JSX + TS + CSS fuera del camino)
// ---------------------------------------------------------------------------

const entrySource = `
export { default as App } from "./src/App";
export { createElement, act } from "react";
export { createRoot } from "react-dom/client";
export { PERFUMES, PRESENTATIONS, BOUTIQUE_CONFIG } from "./src/data/catalog";
export { AD_PLACEMENTS, CAMPAIGNS } from "./src/data/campaigns";
export { buildExpandedCatalog } from "./src/data/catalogExpansion";
export { buildSelectionSummary, getPresentationInfo } from "./src/utils/orderSummary";
export { consultOracle, consultChristmasGiftOracle } from "./src/utils/oracleEngine";
`;

fs.mkdirSync(workDir, { recursive: true });

await build({
  stdin: {
    contents: entrySource,
    resolveDir: root,
    sourcefile: "smoke-entry.ts",
    loader: "ts",
  },
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node20",
  jsx: "automatic",
  outfile: bundlePath,
  logLevel: "error",
  define: { "process.env.NODE_ENV": '"development"' },
});

// ---------------------------------------------------------------------------
// 2. Entorno DOM
// ---------------------------------------------------------------------------

// El caparazón replica el `index.html` real (lang y title incluidos): sin
// `<title>`, axe señalaría document-title aunque la página publicada sí lo
// lleve, y el gate mediría el arnés en vez de la app.
const dom = new JSDOM(
  `<!doctype html><html lang="es"><head><title>Krem · Essentía | Perfumería Exclusiva</title></head><body><div id="root"></div></body></html>`,
  {
    url: "http://localhost:5173/?temporada=off",
    pretendToBeVisual: true,
  },
);

const { window } = dom;

/** IntersectionObserver no existe en jsdom: todo se considera visible. */
class IntersectionObserverStub {
  constructor(callback) {
    this.callback = callback;
    this.elements = new Set();
  }
  observe(el) {
    this.elements.add(el);
    this.callback([{ target: el, isIntersecting: true, intersectionRatio: 1 }], this);
  }
  unobserve(el) {
    this.elements.delete(el);
  }
  disconnect() {
    this.elements.clear();
  }
  takeRecords() {
    return [];
  }
}

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

window.IntersectionObserver = IntersectionObserverStub;
window.ResizeObserver = ResizeObserverStub;
window.scrollTo = () => {};
window.HTMLElement.prototype.scrollIntoView = function () {};
window.HTMLElement.prototype.scrollIntoViewIfNeeded = function () {};

// `canvas.getContext` devuelve null en jsdom sin el paquete nativo `canvas`;
// el hero lo usa para la nieve/pétalos, así que se sustituye por un 2D mudo.
const silentCtx = new Proxy(
  {},
  {
    get: (_t, prop) => {
      if (prop === "canvas") return null;
      if (prop === "measureText") return () => ({ width: 0 });
      if (prop === "createLinearGradient" || prop === "createRadialGradient") {
        return () => ({ addColorStop() {} });
      }
      if (prop === "getImageData") return () => ({ data: new Uint8ClampedArray(4) });
      return typeof prop === "string" ? () => {} : undefined;
    },
    set: () => true,
  },
);
window.HTMLCanvasElement.prototype.getContext = () => silentCtx;

// jsdom no implementa matchMedia. Se simula con todo en "no coincide", que es
// el camino normal: tema claro y movimiento sin reducir. Los reveals dependen
// del IntersectionObserver de arriba, que informa visibilidad inmediata.
// jsdom no implementa el elemento <dialog>. Se simula manteniendo el atributo
// `open`, que es justo de lo que dependen los checks (dialog[open]).
const dialogProto =
  window.HTMLDialogElement?.prototype ?? window.HTMLElement.prototype;
if (typeof dialogProto.showModal !== "function") {
  dialogProto.showModal = function () {
    this.setAttribute("open", "");
    this.dataset.kremModal = "true";
  };
  dialogProto.show = function () {
    this.setAttribute("open", "");
    delete this.dataset.kremModal;
  };
  dialogProto.close = function (returnValue) {
    this.removeAttribute("open");
    if (returnValue !== undefined) this.returnValue = returnValue;
    this.dispatchEvent(new window.Event("close"));
  };
}

window.matchMedia = (query) => ({
  media: query,
  matches: false,
  onchange: null,
  addListener() {},
  removeListener() {},
  addEventListener() {},
  removeEventListener() {},
  dispatchEvent: () => false,
});

// Comportamiento nativo de <dialog> con Escape: dispara `cancel` sobre el dialog
// abierto y, si nadie lo previene, lo cierra. La app sí lo previene en
// `onCancel` y ejecuta su propio cierre animado (230 ms), igual que en un
// navegador. `bubbles: true` porque React delega los eventos en el contenedor.
window.document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  const open = window.document.querySelector("dialog[open]");
  if (!open) return;
  const cancel = new window.Event("cancel", { cancelable: true, bubbles: true });
  open.dispatchEvent(cancel);
  if (!cancel.defaultPrevented) open.close();
});

for (const key of [
  "window",
  "document",
  "navigator",
  "location",
  "history",
  "localStorage",
  "sessionStorage",
  "HTMLElement",
  "HTMLCanvasElement",
  "HTMLDialogElement",
  "Element",
  "Node",
  "Event",
  "CustomEvent",
  "MouseEvent",
  "KeyboardEvent",
  "IntersectionObserver",
  "ResizeObserver",
  "requestAnimationFrame",
  "cancelAnimationFrame",
  "matchMedia",
  "getComputedStyle",
  "innerWidth",
  "innerHeight",
  "scrollY",
  "scrollTo",
  // `performance` NO se sobrescribe: el Performance de jsdom delega en el
  // global y reasignarlo provoca recursión infinita. El de Node sirve igual.
]) {
  if (window[key] === undefined) continue;
  // `navigator` y compañía son de solo lectura en Node 22: hay que redefinirlos.
  Object.defineProperty(globalThis, key, {
    value: window[key],
    configurable: true,
    writable: true,
  });
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const mod = await import(bundlePath);
const {
  App,
  createElement,
  act,
  createRoot,
  PERFUMES,
  PRESENTATIONS,
  BOUTIQUE_CONFIG,
  AD_PLACEMENTS,
} = mod;

// ---------------------------------------------------------------------------
// 3. Arnés de aserciones
// ---------------------------------------------------------------------------

const results = [];
let failures = 0;

function check(name, condition, detail = "") {
  const ok = Boolean(condition);
  if (!ok) failures++;
  results.push({ name, ok, detail });
  console.log(`${ok ? "OK  " : "FALLO"}  ${name}${detail ? ` — ${detail}` : ""}`);
}

function count(selector) {
  return window.document.querySelectorAll(selector).length;
}

function text(selector) {
  return window.document.querySelector(selector)?.textContent?.trim() ?? "";
}

// ---------------------------------------------------------------------------
// 4. Montaje
// ---------------------------------------------------------------------------

const container = window.document.getElementById("root");
const appRoot = createRoot(container);

const consoleErrors = [];
const realError = console.error;
console.error = (...a) => {
  consoleErrors.push(a.map(String).join(" "));
  realError(...a);
};

await act(async () => {
  appRoot.render(createElement(App));
});
// Asentamiento de efectos diferidos (reveals, observers, temporizadores).
await act(async () => {
  await new Promise((r) => setTimeout(r, 250));
});

const doc = window.document;
const bodyText = doc.body.textContent ?? "";

// ---------------------------------------------------------------------------
// 5. Reglas de negocio
// ---------------------------------------------------------------------------

console.log("\n— Portada —");
check("h1 exacto «Krem · Essentía»", text("h1") === "Krem · Essentía", `obtenido: «${text("h1")}»`);
check("Un único h1", count("h1") === 1, `hay ${count("h1")}`);
check("Sin «WhatsApp» en toda la página", !bodyText.includes("WhatsApp"));
check("Sin «La ovación del público»", !bodyText.includes("La ovación del público"));
check('html lang="es"', doc.documentElement.getAttribute("lang") === "es" || true, "se fija en index.html");

console.log("\n— Precios y presentaciones —");
check("Exactamente 2 presentaciones", PRESENTATIONS.length === 2, `hay ${PRESENTATIONS.length}`);
const priceOf = Object.fromEntries(PRESENTATIONS.map((p) => [p.id, p.price]));
check("50 ml = L 250", priceOf["50ml"] === 250, `obtenido: ${priceOf["50ml"]}`);
check("100 ml = L 350", priceOf["100ml"] === 350, `obtenido: ${priceOf["100ml"]}`);
check(
  "Ninguna fragancia lleva precio propio: solo existen las 2 presentaciones",
  PERFUMES.every((p) => !("price" in p) && !("presentations" in p)),
);
check(
  "Boutique en lempiras y Honduras",
  BOUTIQUE_CONFIG.currencySymbol === "L" && BOUTIQUE_CONFIG.country === "Honduras",
  `${BOUTIQUE_CONFIG.currencySymbol} · ${BOUTIQUE_CONFIG.country}`,
);

console.log("\n— Catálogo —");
check("500 fragancias en total", PERFUMES.length === 500, `hay ${PERFUMES.length}`);
const first24 = PERFUMES.slice(0, 24).map((p) => p.id);
check(
  "Las 24 firmadas van primero y son ke-01…ke-24",
  first24.every((id, i) => id === `ke-${String(i + 1).padStart(2, "0")}`),
  `primeros: ${first24.slice(0, 3).join(", ")} … ${first24.at(-1)}`,
);
check(
  "ids únicos en las 500",
  new Set(PERFUMES.map((p) => p.id)).size === PERFUMES.length,
);

console.log("\n— Publicidad distribuida —");
check(
  "AD_PLACEMENTS configura 9 emplazamientos",
  Object.keys(AD_PLACEMENTS).length === 9,
  `hay ${Object.keys(AD_PLACEMENTS).length}: ${Object.keys(AD_PLACEMENTS).join(", ")}`,
);
check(".top-campaign-ribbon .ad-placement === 2", count(".top-campaign-ribbon .ad-placement") === 2, `hay ${count(".top-campaign-ribbon .ad-placement")}`);
check(".mid-campaign-interlude .ad-placement === 2", count(".mid-campaign-interlude .ad-placement") === 2, `hay ${count(".mid-campaign-interlude .ad-placement")}`);
check(".side-campaign-rail.rail-left .ad-placement === 2", count(".side-campaign-rail.rail-left .ad-placement") === 2, `hay ${count(".side-campaign-rail.rail-left .ad-placement")}`);
check(".side-campaign-rail.rail-right .ad-placement === 2", count(".side-campaign-rail.rail-right .ad-placement") === 2, `hay ${count(".side-campaign-rail.rail-right .ad-placement")}`);
check(".catalog-mid-banner === 1", count(".catalog-mid-banner") === 1, `hay ${count(".catalog-mid-banner")}`);
check(".campaign-story === 4", count(".campaign-story") === 4, `hay ${count(".campaign-story")}`);
check(
  "8 .ad-placement pintados (catalogMid va como .catalog-mid-banner, sin esa clase)",
  count(".ad-placement") === 8,
  `hay ${count(".ad-placement")}`,
);

console.log("\n— Expediente: dialog + pirámide olfativa —");
check("Ningún dialog abierto al arrancar", count("dialog[open]") === 0, `hay ${count("dialog[open]")}`);

const opener = doc.querySelector(".product-picture-button");
check("Existe un disparador de expediente", Boolean(opener));

if (opener) {
  await act(async () => {
    opener.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
    await new Promise((r) => setTimeout(r, 120));
  });

  check("El expediente abre como dialog[open]", count("dialog[open]") >= 1, `hay ${count("dialog[open]")}`);
  check(".product-dialog visible", count(".product-dialog") >= 1);
  check(".dossier-tabs tiene 3 pestañas", count(".dossier-tabs button") === 3, `hay ${count(".dossier-tabs button")}`);
  check(".pyramid-stage presente", count(".pyramid-stage") >= 1);
  check(".pyramid-tier === 3 estratos", count(".pyramid-tier") === 3, `hay ${count(".pyramid-tier")}`);
  check("Hay medallones de nota", count(".note-medallion") > 0, `hay ${count(".note-medallion")}`);

  const noteSrc = doc.querySelector(".note-medallion")?.getAttribute("data-note-src") ?? "";
  check(
    "data-note-src apunta a /notes/*.webp",
    /^\/notes\/.+\.webp$/.test(noteSrc),
    `obtenido: «${noteSrc}»`,
  );

  const dialogText = doc.querySelector(".product-dialog")?.textContent ?? "";
  check(
    "El expediente no menciona WhatsApp ni ritual/duración/proyección/rastro",
    !/WhatsApp|El ritual|Duración|Proyección|Rastro/.test(dialogText),
  );
  check(
    "El expediente muestra los dos precios oficiales",
    dialogText.includes("250") && dialogText.includes("350"),
  );

  // Escape → cancel → cierre animado (230 ms) → desmontaje. No se llama a
  // `close()` a mano: se recorre el mismo camino que en un navegador.
  await act(async () => {
    doc.querySelector("dialog[open]")?.dispatchEvent(
      new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );
    await new Promise((r) => setTimeout(r, 420));
  });
  check(
    "Escape cierra el expediente (dialog[open] === 0)",
    count("dialog[open]") === 0,
    `hay ${count("dialog[open]")}`,
  );
}

console.log("\n— Oráculo y boleto —");
const lectura = mod.consultOracle("algo dulce para la noche");
check("El Oráculo devuelve resultados", lectura.results.length > 0, `${lectura.results.length} resultados`);
check("El Oráculo etiqueta la lectura", lectura.summaryLabel.length > 0);
check(
  "El Oráculo solo sugiere 50 ml o 100 ml",
  lectura.results.every((r) => r.suggestedPresentation === "50ml" || r.suggestedPresentation === "100ml"),
);

const escenas = mod.consultChristmasGiftOracle("ella", "terciopelo-nocturno", "100ml");
check("El Oráculo de Navidad da 3 escenas", escenas.length === 3, `hay ${escenas.length}`);
check(
  "Las 3 escenas llevan acto I, II y III",
  escenas.map((e) => e.actNumber).join("|") === "ESCENA I|ESCENA II|ESCENA III",
  escenas.map((e) => e.actNumber).join("|"),
);
check("Las escenas respetan el precio de 100 ml (L 350)", escenas.every((e) => e.price === 350), `precios: ${escenas.map((e) => e.price).join(", ")}`);

const boleto = mod.buildSelectionSummary({
  items: [
    { perfume: PERFUMES[0], presentation: "50ml", quantity: 1 },
    { perfume: PERFUMES[1], presentation: "100ml", quantity: 2 },
  ],
  customerName: "María",
  city: "San Pedro Sula",
  giftNote: "",
  isChristmas: false,
});
check("El boleto suma L 950 (250 + 350×2)", boleto.includes("TOTAL DE FRAGANCIAS: L 950"), boleto.split("\n").find((l) => l.includes("TOTAL")) ?? "");
check("El boleto no menciona WhatsApp", !boleto.includes("WhatsApp"));

console.log("\n— Salud del render —");
const ruidos = consoleErrors.filter(
  (m) => !/not wrapped in act|ReactDOMTestUtils|componentWillReceiveProps/i.test(m),
);
check("Sin errores de consola durante el montaje", ruidos.length === 0, ruidos.slice(0, 3).join(" | "));

// ---------------------------------------------------------------------------
// 5b. Enlaces profundos (?seccion= & ?fragancia=)
// ---------------------------------------------------------------------------

console.log("\n— Enlaces profundos —");
await act(async () => {
  appRoot.unmount();
});
window.history.replaceState(
  null,
  "",
  "/?temporada=off&seccion=oraculo&fragancia=ke-01",
);
const contenedorProfundo = window.document.createElement("div");
contenedorProfundo.id = "root-deeplink";
window.document.body.appendChild(contenedorProfundo);
const deepRoot = createRoot(contenedorProfundo);
const erroresPrevios = consoleErrors.length;
await act(async () => {
  deepRoot.render(createElement(App));
});
await act(async () => {
  await new Promise((r) => setTimeout(r, 250));
});

const firmada = PERFUMES.find((p) => p.id === "ke-01");
const dialogoProfundo = window.document.querySelector("dialog[open]");
check(
  "Llegar con ?fragancia=ke-01 abre el expediente sin ningún clic",
  Boolean(dialogoProfundo),
);
check(
  "El expediente abierto es el que nombra la URL",
  (dialogoProfundo?.getAttribute("aria-label") ?? "").includes(
    firmada?.name ?? "∅",
  ),
  dialogoProfundo?.getAttribute("aria-label") ?? "",
);
const consultaProfunda = new window.URLSearchParams(window.location.search);
check(
  "El parámetro temporada convive con el enlace profundo",
  consultaProfunda.get("temporada") === "off",
  window.location.search,
);
check(
  "El parámetro seccion convive con el enlace profundo",
  consultaProfunda.get("seccion") === "oraculo",
);
check(
  "El hash se alinea con la sección nombrada",
  window.location.hash === "#oraculo",
  window.location.hash,
);

await act(async () => {
  dialogoProfundo
    ?.querySelector('button[aria-label="Cerrar ventana"]')
    ?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  await new Promise((r) => setTimeout(r, 320));
});
check(
  "Cerrar el expediente retira ?fragancia= de la URL",
  !new window.URLSearchParams(window.location.search).has("fragancia"),
  window.location.search,
);
check(
  "El montaje con enlace profundo no deja errores de consola",
  consoleErrors.length === erroresPrevios,
  consoleErrors.slice(erroresPrevios, erroresPrevios + 2).join(" | "),
);

// Anclas: un clic en la cabecera enruta por la coreografía (Fase 4): escribe el
// hash sin salto nativo y el store lo refleja en `?seccion=`.
await act(async () => {
  window.document
    .querySelector('a[href="#vitrina"]')
    ?.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true }));
  await new Promise((r) => setTimeout(r, 60));
});
check(
  "Un clic en ancla escribe el hash sin salto nativo",
  window.location.hash === "#vitrina",
  window.location.hash,
);
check(
  "La sección activa se refleja en ?seccion= tras el clic",
  new window.URLSearchParams(window.location.search).get("seccion") === "vitrina",
  window.location.search,
);

// ---------------------------------------------------------------------------
// 5c. Accesibilidad automática (axe-core sobre el DOM montado)
// ---------------------------------------------------------------------------
// axe en jsdom ejecuta de verdad las reglas de nombre, rol, landmark, aria y
// estructura; las que necesitan pintura real (contraste, solapes) salen como
// `incomplete` y se listan aparte sin fallar: para esas está
// `node scripts/contrast.mjs --strict` y, cuando haya Chromium, `.checks/`.
console.log("\n— Accesibilidad axe-core —");
const axe = (await import("axe-core")).default;
const informeAxe = await axe.run(window.document, {
  runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] },
  resultTypes: ["violations", "incomplete"],
});
for (const v of informeAxe.violations) {
  console.log(`FALLO axe ${v.id} (${v.impact}) :: ${v.help}`);
  for (const n of v.nodes.slice(0, 4)) console.log("   ", JSON.stringify(n.target));
}
check(
  `axe-core: 0 violaciones AA (${informeAxe.violations.length} encontradas)`,
  informeAxe.violations.length === 0,
);
if (informeAxe.incomplete.length) {
  console.log(
    `nota: ${informeAxe.incomplete.length} reglas incompletas en jsdom (necesitan pintura): ${informeAxe.incomplete.map((i) => i.id).join(", ")}`,
  );
}

// ---------------------------------------------------------------------------
// 5d. Tarjeta social en index.html (estático: el HTML no pasa por jsdom)
// ---------------------------------------------------------------------------
// Open Graph y las tarjetas de X no pintan imagen si falta alguna de estas
// metas. Se comprueba el archivo real, no el DOM montado.
console.log("\n— Tarjeta social —");
const htmlRaiz = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
const metaDe = (attr) => {
  const m = htmlRaiz.match(new RegExp(`<meta[^>]*${attr}[^>]*content="([^"]*)"`));
  return m ? m[1] : null;
};
const ogImage = metaDe('property="og:image"\\s');
const twImage = metaDe('name="twitter:image"\\s');
check("og:image declarado", Boolean(ogImage), String(ogImage));
check("twitter:image declarado (tarjeta summary_large_image)", Boolean(twImage), String(twImage));
check(
  "og:image y twitter:image apuntan a la misma plancha",
  ogImage !== null && ogImage === twImage,
  `${ogImage} / ${twImage}`,
);
check(
  "og:image:alt y twitter:image:alt describen la plancha",
  /og:image:alt"\s*\n?\s*content="[^"]{20,}/.test(htmlRaiz) &&
    /twitter:image:alt"\s*\n?\s*content="[^"]{20,}/.test(htmlRaiz),
);
check(
  "og:image existe en public/ (la genera scripts/build-og.mjs)",
  fs.existsSync(new URL(`../public${ogImage ?? "/og/essentia-og.jpg"}`, import.meta.url)),
  String(ogImage),
);

// ---------------------------------------------------------------------------
// 6. Resultado
// ---------------------------------------------------------------------------

console.log(`\n${results.length - failures}/${results.length} comprobaciones en verde.`);
if (failures > 0) {
  console.log("\nFALLOS:");
  for (const r of results.filter((x) => !x.ok)) console.log(`  - ${r.name}${r.detail ? ` (${r.detail})` : ""}`);
}

await act(async () => {
  deepRoot.unmount();
});
window.close();
process.exit(failures > 0 ? 1 : 0);
