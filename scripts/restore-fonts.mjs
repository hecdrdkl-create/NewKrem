/**
 * Restaura los binarios woff2 que `src/styles.css` ya referencia.
 *
 * El CSS declara rangos de peso variables (`font-weight: 400 600` para Cormorant
 * y `300 600` para Jost), así que la fuente tiene que ser la versión VARIABLE:
 * un único archivo por cara cubre todo el rango en vez de una instancia estática
 * que dejaría todos los pesos iguales.
 *
 * Procedencia: paquetes @fontsource* (SIL Open Font License 1.1). Las licencias
 * ya viven en `public/fonts/licenses/`.
 *
 * Uso: npm run fonts
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "public", "fonts");

/** unicode-range oficiales, idénticos en las tres familias. */
const UNICODE_LATIN =
  "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD";
const UNICODE_LATIN_EXT =
  "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF";

/**
 * Cada entrada: [paquete, archivo dentro de `files/`, nombre público].
 * Los nombres públicos `*-ext.woff2` son la segunda cara (latin-ext); los cuatro
 * nombres sin sufijo son exactamente los que `styles.css` ya esperaba.
 */
const FACES = [
  [
    "@fontsource-variable/cormorant-garamond",
    "cormorant-garamond-latin-wght-normal.woff2",
    "cormorant-normal.woff2",
  ],
  [
    "@fontsource-variable/cormorant-garamond",
    "cormorant-garamond-latin-ext-wght-normal.woff2",
    "cormorant-normal-ext.woff2",
  ],
  [
    "@fontsource-variable/cormorant-garamond",
    "cormorant-garamond-latin-wght-italic.woff2",
    "cormorant-italic.woff2",
  ],
  [
    "@fontsource-variable/cormorant-garamond",
    "cormorant-garamond-latin-ext-wght-italic.woff2",
    "cormorant-italic-ext.woff2",
  ],
  ["@fontsource-variable/jost", "jost-latin-wght-normal.woff2", "jost-normal.woff2"],
  [
    "@fontsource-variable/jost",
    "jost-latin-ext-wght-normal.woff2",
    "jost-normal-ext.woff2",
  ],
  ["@fontsource/tenor-sans", "tenor-sans-latin-400-normal.woff2", "tenor-normal.woff2"],
  [
    "@fontsource/tenor-sans",
    "tenor-sans-latin-ext-400-normal.woff2",
    "tenor-normal-ext.woff2",
  ],
];

/** Licencias que deben acompañar a los binarios. */
const LICENSES = ["cormorantgaramond.txt", "jost.txt", "tenorsans.txt"];

fs.mkdirSync(outDir, { recursive: true });

let totalLatin = 0;
let totalExt = 0;
const failures = [];

for (const [pkg, file, publicName] of FACES) {
  const from = path.join(root, "node_modules", pkg, "files", file);
  const to = path.join(outDir, publicName);

  if (!fs.existsSync(from)) {
    failures.push(`${pkg}/files/${file} no existe (¿falta instalar la dependencia?)`);
    continue;
  }

  fs.copyFileSync(from, to);
  const bytes = fs.statSync(to).size;
  if (publicName.includes("-ext.")) totalExt += bytes;
  else totalLatin += bytes;

  console.log(`  ok  public/fonts/${publicName}  ${(bytes / 1024).toFixed(1)} KB`);
}

for (const license of LICENSES) {
  const at = path.join(outDir, "licenses", license);
  if (!fs.existsSync(at)) failures.push(`falta la licencia public/fonts/licenses/${license}`);
}

if (failures.length > 0) {
  console.error("\nFALLOS:");
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}

const kb = (n) => `${(n / 1024).toFixed(1)} KB`;
console.log(`\nCaras restauradas: ${FACES.length}`);
console.log(`Peso latin (lo que descarga un sitio en español): ${kb(totalLatin)}`);
console.log(`Peso latin-ext (solo si aparece un glifo que lo necesite): ${kb(totalExt)}`);
console.log(`\nunicode-range latin:\n  ${UNICODE_LATIN}`);
console.log(`\nunicode-range latin-ext:\n  ${UNICODE_LATIN_EXT}`);
