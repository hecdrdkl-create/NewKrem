/**
 * Krem · Essentía — Tarjeta Open Graph (FASE 3)
 *
 * Genera `public/og/essentia-og.jpg` (1200×630, el tamaño que esperan los
 * depuradores de enlaces) a partir de la plancha REAL del atelier
 * (`design/originals/atelier.jpg`, arte del usuario), no de nada inventado.
 *
 * Encuadre deliberado: la plancha mide 2304×1008 (ratio 2,286) y la tarjeta
 * 1200×630 (ratio 1,905), así que sobra ancho. El recorte se pega a la
 * DERECHA, que es donde vive la composición —bandeja dorada, tres frascos
 * grabados y el arco de la maison— mientras el tercio izquierdo es papel en
 * blanco que no aporta nada a una miniatura social.
 *
 * Sin rótulo a propósito: las caras de la marca solo existen en woff2
 * (`public/fonts/`), que el rasterizador SVG de libvips/Pango no puede
 * consumir; poner texto habría dibujado una tipografía arbitraria del sistema
 * y roto la identidad. El título y la descripción viajan en las etiquetas
 * `<meta>`, que es donde las redes los muestran.
 *
 * Uso
 *   node scripts/build-og.mjs          genera la tarjeta
 *   node scripts/build-og.mjs --check  no escribe; falla si hay deriva
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const SRC = path.join(ROOT, "design", "originals", "atelier.jpg");
const OUT = path.join(ROOT, "public", "og", "essentia-og.jpg");

const ANCHO = 1200;
const ALTO = 630;
const CHECK = process.argv.includes("--check");

// Sin caché de libvips: garantiza que la re-codificación de --check parte del
// disco y no de un búfer retenido en memoria.
sharp.cache(false);

if (!fs.existsSync(SRC)) {
  console.error(`✗ falta el original: ${path.relative(ROOT, SRC)}`);
  process.exit(1);
}

const meta = await sharp(SRC).metadata();
if (!meta.width || !meta.height) {
  console.error("✗ el original no declara dimensiones");
  process.exit(1);
}

// Ventana de recorte: toda la dimensión que sobra se quita por la derecha
// (horizontal) o centrada (vertical), según qué lado sobre.
const objetivo = ANCHO / ALTO;
let cw = meta.height * objetivo;
let ch = meta.height;
if (cw > meta.width) {
  cw = meta.width;
  ch = meta.width / objetivo;
}
const ventana = {
  left: Math.round(meta.width - cw),
  top: Math.round((meta.height - ch) / 2),
  width: Math.round(cw),
  height: Math.round(ch),
};

const buf = await sharp(SRC)
  .extract(ventana)
  .resize(ANCHO, ALTO)
  .jpeg({
    quality: 82,
    mozjpeg: true,
    progressive: true,
    chromaSubsampling: "4:2:0",
  })
  .toBuffer();

if (CHECK) {
  if (!fs.existsSync(OUT)) {
    console.error("✗ falta public/og/essentia-og.jpg (ejecuta `npm run images`)");
    process.exit(1);
  }
  const sha = (b) => crypto.createHash("sha256").update(b).digest("hex");
  if (sha(fs.readFileSync(OUT)) !== sha(buf)) {
    console.error("✗ la OG del disco no coincide con una re-codificación actual");
    process.exit(1);
  }
  console.log("✓ OG al día (misma codificación que produciría el pipeline)");
} else {
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, buf);
  console.log(
    `OG: ${path.relative(ROOT, OUT)} · ${ANCHO}×${ALTO} · recorte ${ventana.width}×${ventana.height} en x=${ventana.left} · ${(buf.length / 1024).toFixed(1)} KB`,
  );
}
