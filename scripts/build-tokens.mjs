#!/usr/bin/env node
/* ═══════════════════════════════════════════════════════════════════════
   KREM · ESSENTÍA — GENERADOR DE LA CAPA DE DISEÑO (rediseño R1)

   Única fuente de valores cromáticos y de escalas del sistema. Emite
   `src/design/tokens.css` (color en OKLCH) y `src/design/scales.css`
   (tipografía, movimiento, espacio, contenedores, profundidad, radios y foco).

   La paleta no está inventada: las anclas se midieron con `sharp` sobre los
   píxeles reales del arte votado en R0 (`design/redesign-originals/`); cada
   hex medido conserva su procedencia en el comentario. Los metales son rampas
   derivadas de esas anclas, porque un foil no es un solo hex.

   Modos:
     node scripts/build-tokens.mjs               regenera ambos archivos
     node scripts/build-tokens.mjs --emit-only   regenera sin auditar
     node scripts/build-tokens.mjs --check       compara disco contra spec
     node scripts/build-tokens.mjs --audit       presupuestos de literales

   Presupuestos que vigila --audit (y que el rediseño hereda de F5):
     · ningún color literal fuera de src/design/tokens.css, salvo las paradas
       #000 de mask-image, donde solo interviene el canal alfa;
     · ningún z-index literal fuera de la escala de profundidad.
   ═══════════════════════════════════════════════════════════════════════ */

import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const SRC = path.join(ROOT, "src");
const CHECK_ONLY = process.argv.includes("--check");
const EMIT_ONLY = process.argv.includes("--emit-only");
const AUDIT_ONLY = process.argv.includes("--audit");

/* ══════════════════════════════════════════════════════════════════════
   1. CONVERSIÓN OKLCH (perceptualmente uniforme)
   ══════════════════════════════════════════════════════════════════════ */

const srgbToLinear = (c) => {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};
const linearToSrgb = (v) => {
  const c = v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
  return Math.min(255, Math.max(0, Math.round(c * 255)));
};

function hexToOklch(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) throw new Error(`hex inválido: ${hex}`);
  const n = parseInt(m[1], 16);
  const r = srgbToLinear((n >> 16) & 255);
  const g = srgbToLinear((n >> 8) & 255);
  const b = srgbToLinear(n & 255);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const mm = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * mm - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * mm + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * mm - 0.808675766 * s;
  const H = (Math.atan2(B, A) * 180) / Math.PI;
  return { L, C: Math.hypot(A, B), H: H < 0 ? H + 360 : H };
}

function oklchToHex({ L, C, H }) {
  const a = C * Math.cos((H * Math.PI) / 180);
  const b = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const bb = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;
  return [linearToSrgb(r), linearToSrgb(g), linearToSrgb(bb)];
}

/** Devuelve la declaración OKLCH y el error de ida y vuelta en 0-255. */
function toOklchCss(hex) {
  const o = hexToOklch(hex);
  const css = `oklch(${(o.L * 100).toFixed(2)}% ${o.C.toFixed(4)} ${o.H.toFixed(2)})`;
  const back = oklchToHex(o);
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  const n = parseInt(m[1], 16);
  const err = Math.max(
    Math.abs(back[0] - ((n >> 16) & 255)),
    Math.abs(back[1] - ((n >> 8) & 255)),
    Math.abs(back[2] - (n & 255)),
  );
  return { css, err };
}

function selfTestColor() {
  const fallos = [];
  for (const hex of ["#000000", "#ffffff", "#f7f0df", "#1f2a23", "#c9a24b"]) {
    const { err } = toOklchCss(hex);
    if (err > 0.5) fallos.push(`${hex} round-trip ${err}`);
  }
  const negro = toOklchCss("#000000").css;
  if (!negro.startsWith("oklch(0.00%")) fallos.push(`negro inesperado: ${negro}`);
  return fallos;
}

/* ══════════════════════════════════════════════════════════════════════
   2. SPEC CROMÁTICO · paleta medida sobre el arte de R0
   ══════════════════════════════════════════════════════════════════════ */

const BASE_LIGHT = [
  ["paper", "#f7f0df", "marfil base: entre el papel de la textura (#fcf9ea) y el cielo del héroe (#f3ebd8)"],
  ["sheet", "#fcf7ea", "superficie elevada: cajones, tarjetas, expediente"],
  ["paper-deep", "#eee3c9", "superficie hundida: actos alternos y pozos"],
  ["ink", "#1f2a23", "tinta honda medida en el follaje grabado del héroe"],
  ["ink-soft", "#43514a", "tinta secundaria: cuerpo largo sobre papel"],
  ["ink-faint", "#5c6a5f", "tinta terciaria: folios, notas, créditos"],
  ["line", "#d9ccab", "filete de latón apagado: reglas y retícula visible"],
  ["line-strong", "#b9a87f", "filete fuerte: subrayados de acto y bordes de tabla"],
  ["brass", "#7d5f28", "latón de estructura y de texto pequeño sobre papel"],
  ["brass-bright", "#c9a24b", "latón luz: acento sobre noche y titulares grandes"],
  ["amber", "#6b340e", "ámbar profundo medido en el licor del frasco"],
  ["night", "#0c110a", "noche medida en el fondo de la campaña"],
  ["night-soft", "#131c15", "noche elevada: superficies sobre noche"],
  ["velvet", "#080d07", "terciopelo medido en el pedestal de la campaña"],
  ["cream", "#f2e8d0", "crema: texto sobre noche y terciopelo"],
  ["selection-bg", "#c9a24b", "fondo de selección de texto"],
  ["selection-ink", "#0c110a", "tinta de selección de texto"],
  ["focus-ring", "#7d5f28", "anillo de foco visible sobre papel"],
  ["on-night-soft", "#cfc3a7", "tinta secundaria sobre noche (invariante por tema)"],
  ["amber-on-night", "#d99a4e", "ámbar de enlace sobre noche (invariante por tema)"],
];

const BASE_DARK = [
  ["paper", "#0c110a"],
  ["sheet", "#121a13"],
  ["paper-deep", "#0a0e09"],
  ["ink", "#f2e8d0"],
  ["ink-soft", "#cfc3a7"],
  ["ink-faint", "#a99e85"],
  ["line", "#39443a"],
  ["line-strong", "#5d6a52"],
  ["brass", "#c9a24b"],
  ["brass-bright", "#e3c377"],
  ["amber", "#d99a4e"],
  ["night", "#0c110a"],
  ["night-soft", "#131c15"],
  ["velvet", "#080d07"],
  ["cream", "#f2e8d0"],
  ["selection-bg", "#c9a24b"],
  ["selection-ink", "#0c110a"],
  ["focus-ring", "#c9a24b"],
  ["on-night-soft", "#cfc3a7"],
  ["amber-on-night", "#d99a4e"],
];

/** Alias de rol: ergonomía de consumo; resuelven por tema automáticamente. */
const ROLES = [
  ["surface", "paper", "superficie general del acto"],
  ["surface-raised", "sheet", "superficie elevada"],
  ["surface-sunken", "paper-deep", "superficie hundida"],
  ["text", "ink", "tinta primaria"],
  ["text-secondary", "ink-soft", "tinta secundaria"],
  ["text-tertiary", "ink-faint", "tinta terciaria"],
  ["border", "line", "filete suave"],
  ["border-strong", "line-strong", "filete fuerte"],
  ["accent", "brass", "acento de estructura"],
  ["accent-bright", "brass-bright", "acento luminoso"],
  ["accent-deep", "amber", "acento profundo"],
];

/* ══════════════════════════════════════════════════════════════════════
   3. SPEC DE ESCALAS
   ══════════════════════════════════════════════════════════════════════ */

const TYPE_SCALE = [
  ["micro", "0.6875rem", "11 px: folios y códigos; mínimo funcional de la casa"],
  ["caption", "0.8125rem", "13 px: etiquetas en mayúsculas, cejas, pies"],
  ["body", "1rem", "16 px: cuerpo de lectura"],
  ["lead", "1.25rem", "20 px: entradillas y cuerpo de acto"],
  ["title-sm", "1.5rem", "24 px: titulares de bloque"],
  ["title", "2rem", "32 px: titulares de sección"],
  ["display-sm", "clamp(2.25rem, 4.5vw, 3.25rem)", "display menor"],
  ["display", "clamp(3rem, 7vw, 5rem)", "display de acto"],
  ["display-lg", "clamp(3.75rem, 10vw, 7.5rem)", "portada y cierres de acto"],
];
const SPACE_SCALE = [4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96, 128];
const Z_SCALE = [
  // Banda A · apilamiento local dentro del contexto de su componente.
  ["bg", "-1", "fondos inmediatos: veladuras y grabados de sección"],
  ["flat", "0", "flujo normal"],
  ["raised", "1", "contenido elevado un paso"],
  ["overlay", "2", "superposiciones locales"],
  // Banda B · croma raíz: un peldaño por capa real, sin empates que
  // resuelva el orden del DOM (principio heredado de F5).
  ["header", "30", "cabecera adherida"],
  ["drawer", "60", "cajones: bolsa, búsqueda, oráculo, menú"],
  ["toast", "80", "aviso transitorio"],
  ["veil", "900", "velo de transición entre actos (R4)"],
  ["skip", "950", "salto de contenido: alcanzable también sobre el velo"],
];
const CONTAINERS = [
  ["measure-page", "1440px", "ancho máximo de composición"],
  ["measure-shell", "1180px", "ancho de cabecera, nav y pie"],
  ["measure-prose", "68ch", "ancho de prosa"],
];

/* ══════════════════════════════════════════════════════════════════════
   4. EMISIÓN DE tokens.css
   ══════════════════════════════════════════════════════════════════════ */

const errors = [];
const registry = new Map(); // nombre → { hex, css, err, comment, scopes }

function reg(name, hex, comment, scope) {
  const { css, err } = toOklchCss(hex);
  if (err > 0.5) errors.push(`round-trip fuera de tolerancia: ${hex} → ${css} (error ${err.toFixed(3)})`);
  const prev = registry.get(name);
  if (prev) {
    // Un nombre solo puede repetirse si cambia de ámbito (claro → oscuro).
    if (prev.scopes.has(scope)) errors.push(`token duplicado en el ámbito «${scope}»: --${name}`);
    prev.scopes.add(scope);
    return css;
  }
  registry.set(name, { hex, css, err, comment, scopes: new Set([scope]) });
  return css;
}

function decl(name, hex, comment, scope = "light") {
  const css = reg(name, hex, comment, scope);
  const body = `--${name}: ${css};`;
  const note = comment ? `/* ${hex} · ${comment} */` : `/* ${hex} */`;
  return `  ${body}${" ".repeat(Math.max(1, 52 - body.length))}${note}`;
}

function refDecl(name, target, comment) {
  const body = `--${name}: var(--${target});`;
  return `  ${body}${" ".repeat(Math.max(1, 52 - body.length))}${comment ? `/* ${comment} */` : ""}`;
}

function buildTokens() {
  const out = [];
  out.push(`/* ═══════════════════════════════════════════════════════════════════════
   KREM · ESSENTÍA — CAPA DE TOKENS CROMÁTICOS (rediseño R1)
   Art Déco rehecho · papel medido, tinta de grabado, latón en rampa

   Única fuente de valores cromáticos crudos del sistema: ningún otro archivo
   declara un color literal (lo vigila \`npm run tokens:audit\`, con la excepción
   documentada de las paradas #000 de mask-image, donde solo importa el alfa).

   Espacio de color: OKLCH. Las anclas se midieron con sharp sobre el arte
   votado en R0; cada comentario conserva el hex medido y su procedencia.
   Este archivo se genera con scripts/build-tokens.mjs: no se edita a mano.
   ═══════════════════════════════════════════════════════════════════════ */`);

  out.push(`
/* ── 1. PALETA BASE · TEMA PAPEL ─────────────────────────────────────── */
:root {`);
  for (const [n, h, c] of BASE_LIGHT) out.push(decl(n, h, c));
  out.push(`}`);

  out.push(`
/* ── 2. PALETA BASE · TEMA NOCTURNO ──────────────────────────────────── */
[data-theme="dark"] {`);
  for (const [n, h] of BASE_DARK) out.push(decl(n, h, "", "dark"));
  out.push(`}`);

  out.push(`
/* ── 3. ROLES DE CONSUMO ───────────────────────────────────────────────
   Alias ergonómicos: siguen al tema porque resuelven tokens que el tema
   oscuro redefine. El CSS de componente consume roles, no bases. */
:root {`);
  for (const [n, t, c] of ROLES) out.push(refDecl(n, t, c));
  out.push(`}`);

  return out.join("\n") + "\n";
}

/* ══════════════════════════════════════════════════════════════════════
   5. EMISIÓN DE scales.css
   ══════════════════════════════════════════════════════════════════════ */

function buildScales() {
  const out = [];
  out.push(`/* ═══════════════════════════════════════════════════════════════════════
   KREM · ESSENTÍA — CAPA DE ESCALAS (rediseño R1)
   Tipografía, movimiento, espacio, contenedores, profundidad, radios y foco.

   La retícula 4/8 se adopta desde el inicio: el UI nace nuevo, así que la
   deuda de adopción que arrastraban F2 y F5 simplemente no existe aquí.
   La profundidad conserva el principio de F5: un peldaño por capa real y
   ningún empate que deje el orden de pintura en manos del DOM.

   Este archivo se genera con scripts/build-tokens.mjs: no se edita a mano.
   ═══════════════════════════════════════════════════════════════════════ */

/* ── 1. TIPOGRAFÍA · familias ────────────────────────────────────────── */
:root {
  --serif: "Cormorant Garamond", "Times New Roman", serif;
  --sans: "Jost", "Century Gothic", sans-serif;
  --label: "Jost", "Century Gothic", sans-serif;
  --wordmark: "Tenor Sans", "Cormorant Garamond", serif;
}

/* ── 2. TIPOGRAFÍA · escala fluida ───────────────────────────────────── */
:root {`);
  for (const [name, value, note] of TYPE_SCALE) {
    const body = `--step-${name}: ${value};`;
    out.push(`  ${body}${" ".repeat(Math.max(1, 44 - body.length))}/* ${note} */`);
  }
  out.push(`}

/* ── 3. MOVIMIENTO · curvas y duraciones ─────────────────────────────── */
:root {
  --ease: cubic-bezier(0.22, 0.61, 0.36, 1);
  --cinema: cubic-bezier(0.65, 0, 0.35, 1);
  --dur-fast: 160ms;
  --dur-base: 320ms;
  --dur-slow: 700ms;
}

/* ── 4. ESPACIO · retícula 4/8 adoptada ──────────────────────────────── */
:root {`);
  SPACE_SCALE.forEach((px, i) => {
    const body = `--space-${i + 1}: ${px}px;`;
    out.push(`  ${body}${" ".repeat(Math.max(1, 24 - body.length))}/* ${px}px */`);
  });
  out.push(`}

/* ── 5. CONTENEDORES ─────────────────────────────────────────────────── */
:root {`);
  for (const [name, value, note] of CONTAINERS) {
    const body = `--${name}: ${value};`;
    out.push(`  ${body}${" ".repeat(Math.max(1, 30 - body.length))}/* ${note} */`);
  }
  out.push(`}

/* ── 6. PROFUNDIDAD · dos bandas, sin empates ────────────────────────── */
:root {`);
  for (const [name, value, note] of Z_SCALE) {
    const body = `--z-${name}: ${value};`;
    out.push(`  ${body}${" ".repeat(Math.max(1, 24 - body.length))}/* ${note} */`);
  }
  out.push(`}

/* ── 7. RADIOS Y ANILLO DE FOCO ────────────────────────────────────────
   El Déco rehecho trabaja en ángulo vivo: el radio por defecto es ninguno y
   los dos restantes existen para pastillas y capelli. */
:root {
  --corner-none: 0;
  --corner-hair: 2px;
  --corner-pill: 999px;
  --focus-ring-w: 2px;
  --focus-ring-offset: 3px;
  --focus-ring-color: var(--focus-ring);
}
`);
  return out.join("\n");
}

/* ══════════════════════════════════════════════════════════════════════
   6. AUDITORÍA DE LITERALES (presupuestos heredados de F5)
   ══════════════════════════════════════════════════════════════════════ */

function collectCss(dir) {
  const found = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) found.push(...collectCss(full));
    else if (entry.name.endsWith(".css")) found.push(full);
  }
  return found;
}

function audit() {
  const TOKENS = path.join(SRC, "design", "tokens.css");
  const violaciones = [];
  const violacionesZ = [];
  let auditados = 0;
  let permitidos = 0;

  for (const file of collectCss(SRC)) {
    if (path.resolve(file) === TOKENS) continue;
    auditados++;
    const rel = path.relative(ROOT, file);
    const lines = fs.readFileSync(file, "utf8").split("\n");
    let prop = "";
    let enComentario = false;
    for (let i = 0; i < lines.length; i++) {
      let texto = lines[i];
      if (enComentario) {
        const fin = texto.indexOf("*/");
        if (fin === -1) continue;
        texto = texto.slice(fin + 2);
        enComentario = false;
      }
      texto = texto.replace(/\/\*[\s\S]*?\*\//g, " ");
      const apertura = texto.indexOf("/*");
      if (apertura !== -1) {
        texto = texto.slice(0, apertura);
        enComentario = true;
      }

      const declMatch = texto.match(/^\s*(-?[a-z-]+)\s*:/);
      if (declMatch) prop = declMatch[1];
      if (/^[^\s:]*\{\s*$/.test(texto) || /^\s*\}/.test(texto)) prop = "";

      for (const m of texto.matchAll(/#[0-9a-fA-F]{3,8}\b|\brgba?\([^)]*\)|\bhsla?\([^)]*\)/g)) {
        const literal = m[0];
        if (/^-?(webkit-)?mask-image$/.test(prop) && /^#000(000)?$/i.test(literal)) {
          permitidos++;
          continue;
        }
        violaciones.push(`${rel}:${i + 1} — ${literal} (${prop || "sin propiedad"})`);
      }
      // No depende del rastreo de `prop`: salta también con reglas de una línea.
      for (const m of texto.matchAll(/(?:^|[;{\s])z-index\s*:\s*(-?\d+)/g)) {
        violacionesZ.push(`${rel}:${i + 1} — z-index: ${m[1]} (usa var(--z-*))`);
      }
    }
  }

  console.log(`archivos CSS auditados: ${auditados} (se excluye src/design/tokens.css)`);
  console.log(`paradas de máscara permitidas: ${permitidos}`);
  let fallo = false;
  if (violaciones.length) {
    fallo = true;
    console.error(`\n✗ ${violaciones.length} colores literales fuera de la capa de tokens:`);
    for (const v of violaciones.slice(0, 30)) console.error("   " + v);
    if (violaciones.length > 30) console.error(`   … y ${violaciones.length - 30} más`);
  }
  if (violacionesZ.length) {
    fallo = true;
    console.error(`\n✗ ${violacionesZ.length} z-index literales fuera de la escala de profundidad:`);
    for (const v of violacionesZ.slice(0, 30)) console.error("   " + v);
    if (violacionesZ.length > 30) console.error(`   … y ${violacionesZ.length - 30} más`);
  }
  if (fallo) process.exit(1);
  console.log("✓ ningún color literal fuera de src/design/tokens.css");
  console.log("✓ ningún z-index literal fuera de la escala de profundidad");
}

/* ══════════════════════════════════════════════════════════════════════
   7. MAIN
   ══════════════════════════════════════════════════════════════════════ */

for (const f of selfTestColor()) errors.push(`self-test del conversor: ${f}`);

const tokensCss = buildTokens();
const scalesCss = buildScales();

if (errors.length) {
  console.error("✗ Errores en la especificación de tokens:");
  for (const e of errors) console.error("  · " + e);
  process.exit(1);
}

const designDir = path.join(SRC, "design");
const targets = [
  [path.join(designDir, "tokens.css"), tokensCss],
  [path.join(designDir, "scales.css"), scalesCss],
];

if (CHECK_ONLY) {
  let drift = 0;
  for (const [file, contenido] of targets) {
    const disco = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "";
    if (disco !== contenido) {
      drift++;
      console.error(`✗ ${path.relative(ROOT, file)} no coincide con la spec (regenera con npm run tokens)`);
    }
  }
  const worst = Math.max(...[...registry.values()].map((v) => v.err));
  console.log(`error máximo de round-trip OKLCH: ${worst.toFixed(4)}/255`);
  if (drift) process.exit(1);
  console.log("✓ tokens.css y scales.css al día con la spec");
  process.exit(0);
}

fs.mkdirSync(designDir, { recursive: true });
for (const [file, contenido] of targets) fs.writeFileSync(file, contenido);

if (EMIT_ONLY) {
  console.log("[--emit-only] src/design/tokens.css y src/design/scales.css regenerados.");
  console.log(`tokens cromáticos: ${registry.size}`);
  process.exit(0);
}

if (AUDIT_ONLY) {
  audit();
  process.exit(0);
}

console.log(`tokens cromáticos emitidos: ${registry.size}`);
const worst = Math.max(...[...registry.values()].map((v) => v.err));
console.log(`error máximo de round-trip OKLCH: ${worst.toFixed(4)}/255`);
audit();
