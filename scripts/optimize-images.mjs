#!/usr/bin/env node
/* ═══════════════════════════════════════════════════════════════════════
   KREM · ESSENTÍA — PIPELINE DE IMAGEN (rediseño R2)

   Deriva todo lo que sirve el front desde los originales votados en R0/R2
   (`design/redesign-originals/`), en dos formatos y varios anchos:

     · WebP  q=58 effort 6   → respaldo universal
     · AVIF  q=50 effort 4   → primero en cada <picture>; se codifica desde el
                                buffer WebP ya reducido, no desde el JPG, para
                                no pagar dos veces el ruido del original
     · LQIP  16 px en base64 → blur-up sin filtro (src/utils/imagePlaceholder)

   Cada derivado se cataloga en `src/data/imageMeta.ts` (dimensiones, ratio y
   LQIP) para reservar caja y evitar CLS. `--check` no recodifica: verifica que
   cada derivado exista con sus dimensiones y que el catálogo esté al día.

   Excepción documentada: `art/paper` (la textura de fondo) no lleva AVIF. Se
   consume como background-image, y un estilo en línea no puede expresar el
   doble valor con type() que exigiría image-set(); convertir solo un uso
   haría descargar los dos formatos de la misma plancha.

   Los huérfanos (derivados que ningún trabajo produce) se retiran, para que
   public/ no despache peso muerto.
   ═══════════════════════════════════════════════════════════════════════ */

import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

sharp.cache(false);
sharp.concurrency(1);

const ROOT = path.resolve(import.meta.dirname, "..");
const ORIG = path.join(ROOT, "design", "redesign-originals");
const PUB = path.join(ROOT, "public");
const CHECK = process.argv.includes("--check");

/** Sin AVIF por diseño: consumo exclusivo como background-image. */
const SIN_AVIF = new Set(["art/paper"]);

/**
 * Un trabajo: original, recorte opcional en fracciones del original, anchos
 * de salida y clave pública sin ancho (`art/hero` → `art/hero-1920.webp`).
 */
const JOBS = [
  { src: "hero-atelier.jpg", out: "art/hero", widths: [1920, 2560] },
  {
    src: "hero-atelier.jpg",
    out: "art/hero-mobile",
    crop: { x: 0.58, y: 0, w: 0.42, h: 1 },
    widths: [720],
  },
  { src: "texture-paper-brass.jpg", out: "art/paper", widths: [1024] },
  { src: "campaign-nocturne.jpg", out: "campaign/nocturne-portrait", widths: [540, 720, 1024] },
  {
    src: "campaign-nocturne.jpg",
    out: "campaign/nocturne-square",
    crop: { x: 0, y: 0.1667, w: 1, h: 0.6667 },
    widths: [600, 900],
  },
  { src: "campaign-nocturne-wide.jpg", out: "campaign/nocturne-wide", widths: [800, 1200, 1376] },
];

const meta = {};
const errores = [];
let bytesDerivados = 0;
let bytesOriginales = 0;

async function deriva(job) {
  const rutaOrig = path.join(ORIG, job.src);
  const info = await sharp(rutaOrig).metadata();
  const w0 = info.width ?? 0;
  const h0 = info.height ?? 0;
  bytesOriginales += fs.statSync(rutaOrig).size;

  for (const ancho of job.widths) {
    if (ancho > w0) errores.push(`${job.out}-${ancho}: pide ${ancho}px de un original de ${w0}px`);
    const escala = ancho / w0;
    let pipeline = sharp(rutaOrig);
    if (job.crop) {
      pipeline = pipeline.extract({
        left: Math.round(job.crop.x * w0),
        top: Math.round(job.crop.y * h0),
        width: Math.round(job.crop.w * w0),
        height: Math.round(job.crop.h * h0),
      });
    }
    const alto = Math.round((job.crop ? job.crop.h * h0 : h0) * escala);
    pipeline = pipeline.resize(ancho, alto, { fit: "fill" });

    const webp = await pipeline.webp({ quality: 58, effort: 6 }).toBuffer();
    const clave = `${job.out}-${ancho}`;
    const rutaWebp = path.join(PUB, `${clave}.webp`);
    fs.mkdirSync(path.dirname(rutaWebp), { recursive: true });

    let avif = null;
    if (!SIN_AVIF.has(job.out)) {
      avif = await sharp(webp).avif({ quality: 50, effort: 4 }).toBuffer();
    }

    const lqip = await sharp(webp)
      .resize(16, Math.max(1, Math.round((16 * alto) / ancho)), { fit: "fill" })
      .webp({ quality: 40 })
      .toBuffer({ resolveWithObject: true });

    if (!CHECK) {
      fs.writeFileSync(rutaWebp, webp);
      if (avif) fs.writeFileSync(path.join(PUB, `${clave}.avif`), avif);
    } else {
      for (const [ext, buf] of [["webp", webp], ["avif", avif]]) {
        if (!buf) continue;
        const ruta = path.join(PUB, `${clave}.${ext}`);
        if (!fs.existsSync(ruta)) errores.push(`falta ${clave}.${ext}`);
        else {
          const m = await sharp(ruta).metadata();
          if (m.width !== ancho || m.height !== alto) {
            errores.push(`${clave}.${ext}: ${m.width}×${m.height} en disco, esperados ${ancho}×${alto}`);
          }
        }
      }
    }
    bytesDerivados += webp.length + (avif?.length ?? 0);
    meta[clave] = {
      w: ancho,
      h: alto,
      ratio: Number((ancho / alto).toFixed(4)),
      lqip: `data:image/webp;base64,${lqip.data.toString("base64")}`,
    };
  }
}

function emiteCatalogo() {
  const claves = Object.keys(meta).sort();
  const cuerpo = claves
    .map(
      (k) =>
        `  "${k}": { w: ${meta[k].w}, h: ${meta[k].h}, ratio: ${meta[k].ratio}, lqip: "${meta[k].lqip}" },`,
    )
    .join("\n");
  return `// ==========================================================================
// KREM · ESSENTÍA — METADATOS DE IMAGEN
// ARCHIVO GENERADO por scripts/optimize-images.mjs. NO EDITAR A MANO.
//
// Clave: la ruta pública sin el «/» inicial y sin extensión, de modo que la
// misma entrada sirve para el WebP y para su hermano AVIF.
//
// · w / h      dimensiones intrínsecas del derivado.
// · ratio      w/h. Reservar la caja con esta relación evita el salto de
//              maquetación (CLS) mientras la imagen no ha llegado.
// · lqip       placeholder mínimo en base64 (16 px de ancho) para el fundido
//              de aparición.
// ==========================================================================

export interface ImageMeta {
  /** Ancho intrínseco en px. */
  readonly w: number;
  /** Alto intrínseco en px. */
  readonly h: number;
  /** Relación de aspecto (w/h) para reservar caja y evitar CLS. */
  readonly ratio: number;
  /** Placeholder mínimo en base64 para el fundido de aparición. */
  readonly lqip: string;
}

export const IMAGE_META: Readonly<Record<string, ImageMeta>> = {
${cuerpo}
};

/** Clave de catálogo de una ruta pública («/art/hero-1920.webp» → «art/hero-1920»). */
export function imageMetaKey(src: string): string {
  return src.replace(/^\\//, "").replace(/\\.(webp|avif)$/, "");
}

/** Metadatos de una ruta pública, si está catalogada. */
export function getImageMeta(src: string): ImageMeta | undefined {
  return IMAGE_META[imageMetaKey(src)];
}

/** Relación de aspecto lista para aspect-ratio, si la ruta está catalogada. */
export function imageAspectRatio(src: string): string | undefined {
  const m = getImageMeta(src);
  return m ? String(m.ratio) : undefined;
}
`;
}

/* ── Huérfanos: derivados que ningún trabajo produce ─────────────────── */
function retiraHuerfanos() {
  const esperados = new Set();
  for (const job of JOBS) {
    for (const ancho of job.widths) {
      esperados.add(`${job.out}-${ancho}.webp`);
      if (!SIN_AVIF.has(job.out)) esperados.add(`${job.out}-${ancho}.avif`);
    }
  }
  let retirados = 0;
  for (const dir of ["art", "campaign"]) {
    const ruta = path.join(PUB, dir);
    if (!fs.existsSync(ruta)) continue;
    for (const f of fs.readdirSync(ruta)) {
      if (!/\.(webp|avif)$/.test(f)) continue;
      if (!esperados.has(`${dir}/${f}`)) {
        if (!CHECK) fs.unlinkSync(path.join(ruta, f));
        retirados++;
      }
    }
  }
  return retirados;
}

const t0 = Date.now();
for (const job of JOBS) await deriva(job);
const huerfanos = retiraHuerfanos();

if (errores.length) {
  console.error("✗ pipeline de imagen:");
  for (const e of errores) console.error("  · " + e);
  process.exit(1);
}

if (CHECK) {
  const catalogo = fs.readFileSync(path.join(ROOT, "src", "data", "imageMeta.ts"), "utf8");
  if (catalogo !== emiteCatalogo()) {
    console.error("✗ src/data/imageMeta.ts no coincide con lo que produciría el pipeline");
    process.exit(1);
  }
  console.log(`imágenes: ${Object.keys(meta).length} · huérfanos: ${huerfanos}`);
  console.log("✓ derivados y catálogo al día");
  process.exit(0);
}

fs.writeFileSync(path.join(ROOT, "src", "data", "imageMeta.ts"), emiteCatalogo());
const mb = (n) => (n / 1024 / 1024).toFixed(2);
console.log(
  `imágenes: ${Object.keys(meta).length} · AVIF: ${Object.keys(meta).length - SIN_AVIF.size} · sin AVIF por diseño: ${SIN_AVIF.size}`,
);
console.log(`derivados: ${mb(bytesDerivados)} MB frente a ${mb(bytesOriginales)} MB de originales`);
console.log(`imageMeta.ts: ${Object.keys(meta).length} entradas · huérfanos retirados: ${huerfanos}`);
console.log(`en ${((Date.now() - t0) / 1000).toFixed(1)} s`);
