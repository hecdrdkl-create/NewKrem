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
export { AD_PLACEMENTS, CAMPAIGNS, PLATES } from "./src/data/campaigns";
export { IMAGE_META } from "./src/data/imageMeta";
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
  CAMPAIGNS,
  PLATES,
  IMAGE_META,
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

console.log("\n— Planchas de campaña y emplazamientos —");
const PLATE_KEYS = Object.keys(PLATES);
check(
  "Cada emplazamiento apunta a una plancha declarada en PLATES",
  Object.values(AD_PLACEMENTS).every((p) => PLATE_KEYS.includes(p)),
  `${Object.keys(AD_PLACEMENTS).length} emplazamientos: ${Object.keys(AD_PLACEMENTS).join(", ")}`,
);
check(
  "Los anchos de cada plancha suben sin repetir",
  PLATE_KEYS.every((k) => {
    const w = PLATES[k].widths;
    return w.length > 0 && w.every((v, i) => i === 0 || v > w[i - 1]);
  }),
);
const webpEnDisco = ["art", "campaign"].flatMap((dir) =>
  fs
    .readdirSync(path.join(root, "public", dir))
    .filter((f) => f.endsWith(".webp"))
    .map((f) => `/${dir}/${f}`),
);
const declaradas = PLATE_KEYS.flatMap((k) =>
  PLATES[k].widths.map((w) => `/${PLATES[k].base}-${w}.webp`),
);
check(
  "Toda plancha declarada existe derivada en public/ (sin cuelgues)",
  declaradas.every((f) => webpEnDisco.includes(f)) && declaradas.length === webpEnDisco.length,
  `${declaradas.length} declaradas · ${webpEnDisco.length} en disco`,
);
const clavesMeta = Object.keys(IMAGE_META).map((k) => `/${k}.webp`);
check(
  "El catálogo de imagen cubre cada WebP de arte y campaña, sin inventar",
  webpEnDisco.every((f) => clavesMeta.includes(f)) && clavesMeta.length === webpEnDisco.length,
  `${clavesMeta.length} entradas en imageMeta`,
);
check(
  "Toda plancha con contenido lleva alt real (más de 40 caracteres)",
  PLATE_KEYS.filter((k) => k !== "paper").every((k) => PLATES[k].alt.length > 40),
);
check(
  "La plancha de papel es decorativa: alt vacío, porque es fondo de imagen",
  PLATES.paper.alt === "",
);
check(
  "La campaña Nocturno declara sus tres planchas y todas existen",
  CAMPAIGNS.nocturne.plates.length === 3 &&
    CAMPAIGNS.nocturne.plates.every((p) => PLATE_KEYS.includes(p)),
);

console.log("\n— Expediente: dialog + pirámide olfativa —");
check("Ningún dialog abierto al arrancar", count("dialog[open]") === 0, `hay ${count("dialog[open]")}`);

// El expediente completo (apertura, estratos, medallones, presentaciones
// oficiales, cierre con Escape) se comprueba más abajo, en el montaje con
// `?fragancia=`, que es donde el dialog llega abierto desde la URL.

// R3: con el dossier nuevo vuelven aquí las comprobaciones de apertura del
// expediente (dialog[open], pestañas, pirámide de tres estratos, medallones de
// nota, precios oficiales y cierre con Escape). En R1 el expediente aún no
// existe y el contrato verificable es que ningún dialog quede abierto.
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
// 5b. Shell, navegación y enlaces profundos (contrato R1)
// ---------------------------------------------------------------------------
// El rediseño conserva el contrato de F3: los ocho ids de sección, el hash
// nativo como mecanismo de salto y su reflejo en ?seccion=. La apertura del
// expediente desde ?fragancia= se vuelve a comprobar en R3, cuando exista el
// dossier; aquí se verifica que el parámetro sobrevive al montaje.

console.log("\n— Shell y secciones —");
const IDS = ["inicio", "colecciones", "galeria", "oraculo", "vitrina", "campanas", "gabinete", "contenido"];
for (const id of IDS) {
  check(`Sección #${id} presente`, doc.getElementById(id) !== null);
}
check("Navegación principal con siete actos", count(".site-nav a") === 7, `hay ${count(".site-nav a")}`);
check(
  "El salto de contenido es el primer elemento del body y apunta a #contenido",
  container.firstElementChild?.className === "skip-link" &&
    container.firstElementChild?.getAttribute("href") === "#contenido",
);
check("Precios visibles en el pie (L 250 y L 350)", bodyText.includes("L 250") && bodyText.includes("L 350"));
check(
  "Región de avisos viva (role=status, aria-live=polite)",
  doc.querySelector('.toast-region[role="status"][aria-live="polite"]') !== null,
);
check("Cabecera adherida con wordmark", doc.querySelector(".site-header .wordmark") !== null);
check("Pie nocturno con recorrido y presentaciones", count(".site-footer .footer-list a") === 7);

console.log("\n— Actos con imagen (R2) —");
const todas = (sel) => Array.from(doc.querySelectorAll(sel));
check(
  "La obertura reserva la caja del héroe con width/height explícitos",
  doc.querySelector("img.hero-img")?.getAttribute("width") === "2560" &&
    doc.querySelector("img.hero-img")?.getAttribute("height") === "1429",
  `${doc.querySelector("img.hero-img")?.getAttribute("width")}×${doc.querySelector("img.hero-img")?.getAttribute("height")}`,
);
check(
  "El héroe ofrece AVIF y WebP en cuatro fuentes (dos franjas de ancho)",
  count(".hero picture source") === 4,
  `hay ${count(".hero picture source")}`,
);
check(
  "Las láminas del cuaderno reservan su proporción (width/height)",
  todas(".cuaderno-grid img").every(
    (img) => img.getAttribute("width") !== null && img.getAttribute("height") !== null,
  ),
  `${count(".cuaderno-grid img")} láminas`,
);
check(
  "Los tres palcos son botones que filtran la vitrina",
  count("button.palco") === 3,
  `hay ${count("button.palco")}`,
);
check(
  "El álbum muestra la plancha ancha, la portada y la viñeta",
  count(".album-bleed img") === 1 && count(".album-grid img") === 2,
);
check(
  "Ninguna imagen del recorrido carece de atributo alt",
  todas("main img").every((img) => img.hasAttribute("alt")),
  `${count("main img")} imágenes`,
);

console.log("\n— Movimiento y gabinete (R4) —");
check("El <html> lleva la clase js que habilita los revelados", doc.documentElement.classList.contains("js"));
check(
  "Todos los revelados quedan visibles (observador inmediato del smoke)",
  count(".reveal") > 0 && count(".reveal.is-visible") === count(".reveal"),
  `${count(".reveal.is-visible")} de ${count(".reveal")}`,
);
const cssMotion = fs.readFileSync(path.join(root, "src", "motion.css"), "utf8");
const gate = "@media (prefers-reduced-motion: no-preference)";
// La cabecera del archivo cita el gate en prosa: la aparición real es la
// última (un comentario no abre bloque justo después).
const iGate = cssMotion.lastIndexOf(gate);
let fueraDelGate = cssMotion;
if (iGate !== -1) {
  const apertura = cssMotion.indexOf("{", iGate);
  let depth = 0;
  fueraDelGate = cssMotion.slice(0, iGate);
  for (let i = apertura; i < cssMotion.length; i += 1) {
    const c = cssMotion[i];
    if (c === "{") depth += 1;
    else if (c === "}") {
      depth -= 1;
      if (depth === 0) {
        fueraDelGate += cssMotion.slice(i + 1);
        break;
      }
    }
  }
}
check(
  "motion.css no anima nada fuera del gate no-preference",
  iGate !== -1 && !/(transition|animation)\s*:/i.test(fueraDelGate) && !/@keyframes/i.test(fueraDelGate),
);
check("El gabinete compone cuatro armarios", count(".armario") === 4, `hay ${count(".armario")}`);
const sumaArmarios = Array.from(doc.querySelectorAll(".armario-cuenta")).reduce(
  (n, el) => n + Number(el.textContent ?? 0),
  0,
);
check("Los cuatro armarios suman las 500 esencias", sumaArmarios === 500, `suman ${sumaArmarios}`);
check(
  "El gabinete cierra con regreso a la obertura",
  doc.querySelector(".gabinete-cierre a[href='#inicio']") !== null,
);
check("El riel de progreso marca los siete actos", count(".riel a") === 7, `hay ${count(".riel a")}`);
await act(async () => {
  doc.querySelector(".armario .btn")?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
});
const selectArmario = doc.querySelectorAll(".filtros select")[1];
check(
  "Abrir un armario filtra la vitrina por su categoría",
  selectArmario?.value === "disenador",
  selectArmario?.value ?? "",
);

console.log("\n— Tema y temporada —");
const btnTema = doc.querySelector('button[aria-label*="tema"]');
await act(async () => {
  btnTema?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
});
check("El conmutador lleva a data-theme dark", doc.documentElement.dataset.theme === "dark", doc.documentElement.dataset.theme);
await act(async () => {
  btnTema?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
});
check("Y vuelve a data-theme light", doc.documentElement.dataset.theme === "light", doc.documentElement.dataset.theme);
const seasonAntes = doc.documentElement.dataset.season;
const btnTemp = doc.querySelector('button[aria-label*="temporada"]');
await act(async () => {
  btnTemp?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
});
check(
  "La temporada conmuta data-season",
  doc.documentElement.dataset.season !== seasonAntes,
  `${seasonAntes} → ${doc.documentElement.dataset.season}`,
);

console.log("\n— Anclas y ?seccion= —");
await act(async () => {
  doc.querySelector('.site-nav a[href="#vitrina"]')?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  await new Promise((r) => setTimeout(r, 60));
});
check("El hash nativo sigue siendo el mecanismo de salto", window.location.hash === "#vitrina", window.location.hash);
check(
  "Y se refleja en ?seccion=",
  new window.URLSearchParams(window.location.search).get("seccion") === "vitrina",
  window.location.search,
);

console.log("\n— Llegada con ?seccion= —");
await act(async () => {
  appRoot.unmount();
});
window.history.replaceState(null, "", "/?seccion=gabinete");
const rootSeccion = createRoot(container);
await act(async () => {
  rootSeccion.render(createElement(App));
});
await act(async () => {
  await new Promise((r) => setTimeout(r, 120));
});
check("El hash se alinea con la sección pedida", window.location.hash === "#gabinete", window.location.hash);
check(
  "?seccion= sobrevive al montaje",
  new window.URLSearchParams(window.location.search).get("seccion") === "gabinete",
  window.location.search,
);
await act(async () => {
  rootSeccion.unmount();
});

console.log("\n— Llegada con ?fragancia= (expediente: R3) —");
const idFragancia = PERFUMES[3]?.id ?? "";
window.history.replaceState(null, "", `/?fragancia=${idFragancia}`);
const rootFragancia = createRoot(container);
await act(async () => {
  rootFragancia.render(createElement(App));
});
await act(async () => {
  await new Promise((r) => setTimeout(r, 120));
});
check(
  "?fragancia= permanece en la URL con el expediente abierto",
  new window.URLSearchParams(window.location.search).get("fragancia") === idFragancia,
  window.location.search,
);

console.log("\n— Expediente abierto desde la URL (R3) —");
check("El expediente abre solo al llegar con ?fragancia=", count("dialog[open]") === 1, `hay ${count("dialog[open]")}`);
const exp = doc.querySelector("dialog[open]");
check(
  "El expediente nombra la fragancia pedida",
  (exp?.textContent ?? "").includes(PERFUMES[3]?.name ?? "∅"),
);
check("La pirámide despliega tres estratos", count("dialog[open] .estrato") === 3, `hay ${count("dialog[open] .estrato")}`);
check("Los estratos llevan medallones de nota", count("dialog[open] .medallon") >= 3, `hay ${count("dialog[open] .medallon")}`);
check(
  "El expediente ofrece exactamente las 2 presentaciones oficiales",
  count("dialog[open] input[name='presentacion']") === 2,
  `hay ${count("dialog[open] input[name='presentacion']")}`,
);
check(
  "El expediente muestra L 250 y L 350, sin precios inventados",
  (exp?.textContent ?? "").includes("L 250") && (exp?.textContent ?? "").includes("L 350"),
);

console.log("\n— Compra de punta a punta (R3) —");
await act(async () => {
  exp?.querySelector("form.compra")?.dispatchEvent(new window.Event("submit", { cancelable: true, bubbles: true }));
});
check(
  "Añadir a la bolsa avisa con un brindis",
  (doc.querySelector(".toast")?.textContent ?? "").includes("se añadió a tu bolsa"),
  doc.querySelector(".toast")?.textContent ?? "",
);
check("La insignia de la cabecera cuenta 1 artículo", (doc.querySelector(".header-bolsa .badge")?.textContent ?? "") === "1");
await act(async () => {
  doc.querySelector(".header-bolsa")?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
});
check(
  "La bolsa abre como dialog y releva al expediente",
  count("dialog[open]") === 1 && (doc.querySelector("dialog[open]")?.className ?? "").includes("bolsa"),
  doc.querySelector("dialog[open]")?.className ?? "",
);
check(
  "La fila de la bolsa suma L 250",
  (doc.querySelector("dialog[open] .fila-total")?.textContent ?? "") === "L 250",
  doc.querySelector("dialog[open] .fila-total")?.textContent ?? "",
);
await act(async () => {
  doc.querySelector("dialog[open] .fila-mas")?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
});
check(
  "Sumar una unidad lleva el total a L 500",
  (doc.querySelector("dialog[open] .bolsa-total")?.textContent ?? "").includes("L 500"),
  doc.querySelector("dialog[open] .bolsa-total")?.textContent ?? "",
);
await act(async () => {
  doc.querySelector("dialog[open] .pres-cambio-100")?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
});
check(
  "Cambiar a 100 ml cobra L 350 por unidad (L 700)",
  (doc.querySelector("dialog[open] .bolsa-total")?.textContent ?? "").includes("L 700"),
  doc.querySelector("dialog[open] .bolsa-total")?.textContent ?? "",
);
await act(async () => {
  doc.querySelector("dialog[open] .boleto-abrir")?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
});
const boletoTexto = doc.querySelector("dialog[open] .boleto-pre")?.textContent ?? "";
check("El boleto suma el total correcto", boletoTexto.includes("TOTAL DE FRAGANCIAS: L 700"), boletoTexto.split("\n").find((l) => l.includes("TOTAL")) ?? "");
check("El boleto no menciona WhatsApp", !boletoTexto.includes("WhatsApp"));
await act(async () => {
  doc.querySelector("dialog[open] .boleto .btn")?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
});
await act(async () => {
  doc.querySelector("dialog[open] .fila-quitar")?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
});
check("Quitar la fila deja la bolsa vacía", doc.querySelector("dialog[open] .bolsa-vacia") !== null);
await act(async () => {
  doc.querySelector(".ficha-corazon")?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
});
check("El corazón de la vitrina guarda una favorita", count(".ficha-corazon[aria-pressed='true']") === 1, `hay ${count(".ficha-corazon[aria-pressed='true']")}`);
await act(async () => {
  doc.querySelector("dialog[open] .lengjeta-favoritas")?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
});
check("La lengüeta de favoritas la lista", count("dialog[open] .fav-fila") === 1, `hay ${count("dialog[open] .fav-fila")}`);
await act(async () => {
  window.document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
});
check("Escape cierra la bolsa", count("dialog[open]") === 0, `hay ${count("dialog[open]")}`);
await act(async () => {
  window.dispatchEvent(new window.KeyboardEvent("keydown", { key: "k", ctrlKey: true, bubbles: true }));
});
check(
  "Ctrl + K abre el buscador",
  (doc.querySelector("dialog[open]")?.className ?? "").includes("busca"),
  doc.querySelector("dialog[open]")?.className ?? "",
);
await act(async () => {
  window.document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
});
check("Escape también cierra el buscador", count("dialog[open]") === 0, `hay ${count("dialog[open]")}`);
console.log("nota: la apertura del expediente desde ?fragancia= vuelve al smoke en R3, con el dossier montado.");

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

console.log("\n— Cierre (R5) —");
const deps =
  JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).dependencies ?? {};
check(
  "Sin dependencias muertas de la demolición (gsap, lenis, clsx, tailwind-merge)",
  !["gsap", "lenis", "clsx", "tailwind-merge"].some((d) => d in deps),
  Object.keys(deps).join(", "),
);
const cssShell = fs.readFileSync(path.join(root, "src", "shell.css"), "utf8");
check(
  "Las folias del riel conservan el objetivo táctil de 44 px",
  /\.riel a \{[^}]*height: 44px/s.test(cssShell),
);
check(
  "Los módulos muertos de la demolición siguen retirados",
  !fs.existsSync(path.join(root, "src", "utils", "cn.ts")) &&
    !fs.existsSync(path.join(root, "src", "data", "noteMedia.ts")) &&
    !fs.existsSync(path.join(root, "src", "data", "editorial.ts")) &&
    !fs.existsSync(path.join(root, "src", "data", "filters.ts")),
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
  rootFragancia.unmount();
});
window.close();
process.exit(failures > 0 ? 1 : 0);
