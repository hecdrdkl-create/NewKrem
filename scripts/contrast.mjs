/**
 * KREM · ESSENTÍA — VERIFICADOR DE CONTRASTE WCAG
 *
 * Lee los tokens de color directamente de `src/styles.css` (nada está escrito a
 * mano aquí) y calcula el ratio de contraste WCAG 2.x de todos los pares
 * texto/fondo relevantes, en tema claro y oscuro.
 *
 * Uso:
 *   node scripts/contrast.mjs             → tabla por pantalla
 *   node scripts/contrast.mjs --markdown  → lista para pegar en docs/
 *   node scripts/contrast.mjs --strict    → falla si algún par de texto normal
 *                                           está por debajo de 4.5:1
 *
 * Criterio WCAG 2.2 AA:
 *   · texto normal  < 24 px            → 4.5:1
 *   · texto grande  >= 24 px (o 19 px
 *     negrita) y componentes de UI     → 3:1
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseColor, selfTestColor } from "./color.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CSS = path.join(root, "src", "design", "tokens.css");

const asMarkdown = process.argv.includes("--markdown");
const strict = process.argv.includes("--strict");

/**
 * Resuelve un color literal a {r,g,b}. Acepta hex y oklch(): la capa de tokens
 * está en OKLCH desde la Fase 2. Implementación en scripts/color.mjs.
 */
const parseHex = parseColor;

/** Luminancia relativa según WCAG 2.x. */
function luminance({ r, g, b }) {
  const channel = (v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** Ratio de contraste 1..21. */
function contrast(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * Extrae los tokens de un bloque CSS cuyo selector coincide, resolviendo las
 * referencias `var(--otro)` hasta dar con un color literal.
 */
function readTokens(source, selector) {
  // src/design/tokens.css agrupa los tokens en varias secciones, de modo que
  // hay más de un bloque `:root`. Se fusionan todos en orden de aparición, que
  // es exactamente lo que haría la cascada para selectores de igual peso.
  const bodies = [];
  let cursor = 0;
  for (;;) {
    const start = source.indexOf(selector, cursor);
    if (start === -1) break;
    const open = source.indexOf("{", start);
    const close = source.indexOf("\n}", open);
    if (open === -1 || close === -1) break;
    bodies.push(source.slice(open + 1, close));
    cursor = close + 2;
  }
  if (!bodies.length) throw new Error(`no se encuentra el selector ${selector}`);

  const raw = new Map();
  for (const body of bodies) {
    for (const line of body.split("\n")) {
      const m = line.match(/^\s*(--[\w-]+)\s*:\s*([^;]+);/);
      if (m) raw.set(m[1], m[2].trim());
    }
  }

  const resolve = (value, seen = new Set()) => {
    const ref = value.match(/^var\((--[\w-]+)\)$/);
    if (!ref || !ref[1]) {
      // Literal: hex u oklch(). Se descarta lo que lleve alfa o degradados,
      // porque no es comparable como color de texto sólido.
      const lit = value.match(/#[0-9a-fA-F]{3,8}\b|^oklch\([^)]*\)$/);
      return lit ? lit[0] : null;
    }
    if (seen.has(ref[1])) return null; // ciclo
    seen.add(ref[1]);
    const target = raw.get(ref[1]);
    return target ? resolve(target, seen) : null;
  };

  const tokens = new Map();
  for (const [name, value] of raw) {
    const literal = resolve(value);
    if (literal) tokens.set(name, literal);
  }
  return tokens;
}

/**
 * Pares a auditar. `text` sobre `bg`; `large` marca los usos donde basta 3:1
 * porque el cuerpo tipográfico es >= 24 px o es un componente de interfaz.
 *
 * `decorative: true` identifica tokens que hoy NO se usan como color de texto
 * (solo fondos y degradados) o que no tienen ningún uso. Se informan aparte y
 * no cuentan como fallo: exigirles 4,5:1 sería auditar un uso que no existe.
 * Si la Fase 2 los incorpora como texto, hay que quitarles la marca.
 */
const PAIRS = [
  { text: "--ink", bg: "--paper", label: "Tinta sobre papel" },
  { text: "--ink", bg: "--paper-deep", label: "Tinta sobre papel hundido" },
  { text: "--ink", bg: "--sheet", label: "Tinta sobre superficie elevada" },
  { text: "--ink-soft", bg: "--paper", label: "Tinta secundaria sobre papel" },
  { text: "--ink-soft", bg: "--sheet", label: "Tinta secundaria sobre elevada" },
  { text: "--ink-faint", bg: "--paper", label: "Tinta terciaria (folios) sobre papel" },
  { text: "--ink-faint", bg: "--sheet", label: "Terciaria (firmas, pies de fila) sobre elevada" },
  { text: "--brass", bg: "--paper", label: "Latón de estructura sobre papel (label pequeña)" },
  { text: "--brass", bg: "--sheet", label: "Latón de estructura sobre elevada" },
  { text: "--amber", bg: "--paper", label: "Ámbar profundo (enlaces) sobre papel" },
  { text: "--cream", bg: "--night", label: "Crema sobre noche" },
  { text: "--cream", bg: "--velvet", label: "Crema sobre terciopelo (campaña)" },
  { text: "--on-night-soft", bg: "--night", label: "Secundaria sobre noche" },
  { text: "--brass-bright", bg: "--night", label: "Latón luz sobre noche (labels)" },
  { text: "--amber-on-night", bg: "--night", label: "Ámbar sobre noche (enlaces)" },
  { text: "--selection-ink", bg: "--selection-bg", label: "Selección de texto" },
  { text: "--night", bg: "--accent-bright", label: "Insignia de la bolsa: noche sobre latón luz" },
  // Sin uso como texto: se vigilan, no se exigen.
  { text: "--line-strong", bg: "--paper", label: "Filete fuerte sobre papel", decorative: true },
  { text: "--brass-bright", bg: "--velvet", label: "Latón luz sobre terciopelo", large: true, decorative: true },
];

const fallosConversor = selfTestColor();
if (fallosConversor.length) {
  console.error("✗ self-test del conversor de color:");
  for (const f of fallosConversor) console.error("   " + f);
  process.exit(1);
}

const source = fs.readFileSync(CSS, "utf8");
const themes = [
  { name: "Claro", selector: ":root {", tokens: readTokens(source, ":root {") },
  {
    name: "Oscuro",
    selector: '[data-theme="dark"] {',
    tokens: readTokens(source, '[data-theme="dark"] {'),
  },
];

let failures = 0;
const watch = [];
const out = [];

for (const theme of themes) {
  out.push(`\n### Tema ${theme.name.toLowerCase()}\n`);
  out.push("| Uso | Texto | Fondo | Ratio | Mínimo | Resultado |");
  out.push("| --- | --- | --- | --- | --- | --- |");

  for (const pair of PAIRS) {
    const fgHex = theme.tokens.get(pair.text);
    const bgHex = theme.tokens.get(pair.bg);
    // El tema oscuro no redefine todos los tokens; hereda del :root.
    const fg = parseHex(fgHex ?? themes[0].tokens.get(pair.text) ?? "");
    const bg = parseHex(bgHex ?? themes[0].tokens.get(pair.bg) ?? "");

    if (!fg || !bg) {
      out.push(`| ${pair.label} | ${pair.text} | ${pair.bg} | — | — | token ausente |`);
      continue;
    }

    const ratio = contrast(fg, bg);
    const min = pair.large ? 3 : 4.5;
    const ok = ratio >= min;
    if (!ok && !pair.decorative) failures++;
    if (!ok && pair.decorative) {
      watch.push(`${theme.name} · ${pair.label}: ${ratio.toFixed(2)}:1 (mínimo ${min}:1)`);
    }

    const verdict = ok
      ? "pasa"
      : pair.decorative
        ? "vigilar (hoy no se usa como texto)"
        : "FALLA";

    out.push(
      `| ${pair.label} | \`${fgHex ?? "(heredado)"}\` | \`${bgHex ?? "(heredado)"}\` | ` +
        `**${ratio.toFixed(2)}:1** | ${min}:1 | ${verdict} |`,
    );
  }
}

const header = [
  "# Contraste de color — Krem · Essentía",
  "",
  `Generado con \`node scripts/contrast.mjs\` el ${new Date().toISOString().slice(0, 10)}.`,
  "Los valores se leen de `src/design/tokens.css`; no se editan a mano.",
];

console.log(header.join("\n"));
console.log(out.join("\n"));

if (watch.length > 0) {
  console.log(
    "\n### Tokens por debajo del mínimo que hoy no se usan como texto\n",
  );
  console.log(
    "No cuentan como fallo de accesibilidad, pero la Fase 2 debe darles valor\n" +
      "de tema oscuro o eliminarlos antes de usarlos:\n",
  );
  for (const w of watch) console.log(`- ${w}`);
}

console.log(
  `\nViolaciones AA reales (texto en uso): ${failures}` +
    (strict ? "" : "  (informativo; usa --strict para que falle el proceso)"),
);

if (strict && failures > 0) process.exit(1);
