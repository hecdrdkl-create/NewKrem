/**
 * Krem · Essentía — Pipeline de imágenes (FASE 3)
 *
 * Qué hace
 *   1. Genera un hermano AVIF de cada WebP de `public/campaign/` y `public/art/`.
 *   2. Genera un LQIP (placeholder mínimo) por imagen.
 *   3. Emite `src/data/imageMeta.ts` con dimensiones, relación de aspecto y LQIP.
 *   4. Informa del ahorro real y verifica la pérdida por píxel frente al WebP.
 *
 * Decisiones medidas, no elegidas a ojo
 *   · El AVIF se codifica DESDE el WebP existente y no desde los JPG de
 *     `design/campaign-originals/`. Motivo: las variantes cuya proporción
 *     difiere de la del original son recortes cuyo encuadre no está registrado
 *     en ninguna parte; volver a recortar habría inventado dirección de arte.
 *     Codificar desde el WebP preserva la composición píxel a píxel.
 *   · Los WebP NO se re-codifican. Se midió: a q=82 el ahorro es del 0 % y a
 *     q=74 es del 12-19 % con más riesgo relativo. Ya están bien codificados,
 *     así que se dejan intactos y el AVIF se sirve por delante con <picture>.
 *   · Calidad AVIF por defecto 58: en cinco muestras representativas rinde
 *     −30…−39 % de peso con una diferencia media de ~2/255 por canal, por
 *     debajo del umbral perceptible en contenido fotográfico.
 *   · `art/el`, `art/ella` y `art/unisex` NO llevan AVIF (ver `SIN_AVIF`). Esas
 *     tres planchas se usan a la vez como <img> en la galería y como
 *     `background-image` en línea en las fichas del catálogo. Un estilo en
 *     línea no puede expresar el doble valor de respaldo que exige
 *     `image-set()` con `type()`, así que negociar AVIF ahí no es seguro. Si se
 *     convirtiera solo el <img>, un navegador con AVIF acabaría descargando los
 *     dos formatos de la misma plancha y gastaría más bytes que hoy. Siguen en
 *     `IMAGE_META`: sus dimensiones y su LQIP valen para cualquier formato.
 *
 * Uso
 *   node scripts/optimize-images.mjs            genera AVIF, LQIP e imageMeta.ts
 *   node scripts/optimize-images.mjs --check    no escribe; falla si hay deriva
 *   node scripts/optimize-images.mjs --force    re-codifica aunque el AVIF exista
 *
 * Opciones: --quality=N --effort=N --lqip=N (ancho del placeholder en px)
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const PUBLIC = path.join(ROOT, "public");
const OUT_TS = path.join(ROOT, "src", "data", "imageMeta.ts");

const arg = (name, dflt) => {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? Number(hit.split("=")[1]) : dflt;
};
const CHECK = process.argv.includes("--check");
const FORCE = process.argv.includes("--force");
const QUALITY = arg("quality", 58);
const EFFORT = arg("effort", 5);
const LQIP_W = arg("lqip", 16);

/**
 * Imágenes que deliberadamente no llevan hermano AVIF (motivo en la cabecera:
 * también se consumen como `background-image` en línea). Siguen catalogadas en
 * `IMAGE_META`, porque sus dimensiones y su LQIP valen para cualquier formato.
 */
const SIN_AVIF = new Set(["art/el", "art/ella", "art/unisex"]);

// Sin caché de operaciones de libvips: con ella activada, comparar dos lecturas
// del mismo nombre de archivo devuelve datos obsoletos y falsea las mediciones.
sharp.cache(false);

/* ══════════════════════════════════════════════════════════════════════
   Inventario
   ══════════════════════════════════════════════════════════════════════ */

function inventario() {
  const dirs = ["campaign", "art"];
  const out = [];
  for (const d of dirs) {
    const abs = path.join(PUBLIC, d);
    if (!fs.existsSync(abs)) continue;
    for (const f of fs.readdirSync(abs).sort()) {
      if (!f.toLowerCase().endsWith(".webp")) continue;
      out.push({ dir: d, file: f, webp: path.join(abs, f), key: `${d}/${f.replace(/\.webp$/i, "")}` });
    }
  }
  return out;
}

/* ══════════════════════════════════════════════════════════════════════
   Medición de pérdida por píxel (en memoria, nunca en disco)
   ══════════════════════════════════════════════════════════════════════ */

async function perdida(refBuf, candBuf) {
  const [A, B] = await Promise.all([
    sharp(refBuf).ensureAlpha().raw().toBuffer(),
    sharp(candBuf).ensureAlpha().raw().toBuffer(),
  ]);
  if (A.length !== B.length) return { mean: Infinity, max: 255 };
  let sum = 0;
  let max = 0;
  for (let i = 0; i < A.length; i++) {
    const d = A[i] > B[i] ? A[i] - B[i] : B[i] - A[i];
    sum += d;
    if (d > max) max = d;
  }
  return { mean: sum / A.length, max };
}

/* ══════════════════════════════════════════════════════════════════════
   Emisión de src/data/imageMeta.ts
   ══════════════════════════════════════════════════════════════════════ */

function emitirTs(entries) {
  const lineas = [];
  lineas.push(`// ==========================================================================
// KREM · ESSENTÍA — METADATOS DE IMAGEN
// ARCHIVO GENERADO por scripts/optimize-images.mjs. NO EDITAR A MANO.
//
// Clave: la ruta pública sin el «/» inicial y sin extensión, de modo que la
// misma entrada sirve para el WebP y para su hermano AVIF.
//
// · w / h      dimensiones intrínsecas del archivo de mayor tamaño.
// · ratio      w/h. Reservar la caja con esta relación evita el salto de
//              maquetación (CLS) mientras la imagen no ha llegado.
// · lqip       placeholder mínimo en base64 (${LQIP_W}px de ancho) para el fundido
//              de aparición. Cuesta ~${(entries.reduce((s, e) => s + e.lqip.length, 0) / 1024).toFixed(1)} KB en total para ${entries.length} imágenes.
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

export const IMAGE_META: Readonly<Record<string, ImageMeta>> = {`);
  for (const e of entries) {
    lineas.push(
      `  "${e.key}": { w: ${e.w}, h: ${e.h}, ratio: ${e.ratio}, lqip: "${e.lqip}" },`,
    );
  }
  lineas.push(`};

/** Normaliza una ruta pública a la clave de \`IMAGE_META\`. */
export function imageMetaKey(src: string): string {
  return src.replace(/^\\/+/, "").replace(/\\.(webp|avif|jpg|jpeg|png)$/i, "");
}

/**
 * Metadatos de una imagen pública. Acepta la ruta con o sin extensión y en
 * WebP o AVIF. Devuelve \`undefined\` si la imagen no está catalogada, para que
 * el consumidor pueda degradar sin romper.
 */
export function getImageMeta(src: string): ImageMeta | undefined {
  return IMAGE_META[imageMetaKey(src)];
}

/**
 * Relación de aspecto lista para volcar a CSS (\`aspect-ratio\`), o \`undefined\`
 * si la imagen no está catalogada.
 */
export function imageAspectRatio(src: string): string | undefined {
  const m = getImageMeta(src);
  return m ? \`\${m.w} / \${m.h}\` : undefined;
}
`);
  return lineas.join("\n");
}

/* ══════════════════════════════════════════════════════════════════════
   Principal
   ══════════════════════════════════════════════════════════════════════ */

const imagenes = inventario();
if (!imagenes.length) {
  console.error("✗ no se ha encontrado ningún WebP en public/campaign o public/art");
  process.exit(1);
}

const entries = [];
let webpTotal = 0;
let avifTotal = 0;
let peorMedia = 0;
let peorMax = 0;
let peorArchivo = "";
let generados = 0;
let reutilizados = 0;
const derivas = [];
const huerfanos = [];

for (const im of imagenes) {
  const srcBuf = fs.readFileSync(im.webp);
  const meta = await sharp(srcBuf).metadata();
  const avifPath = im.webp.replace(/\.webp$/i, ".avif");

  let avifBuf = null;
  if (SIN_AVIF.has(im.key)) {
    // Fuera del inventario AVIF. Si queda un hermano suelto de una corrida
    // anterior se retira, para que `public/` no despache peso muerto.
    if (fs.existsSync(avifPath)) {
      huerfanos.push(`${im.key}.avif`);
      if (!CHECK) fs.rmSync(avifPath);
    }
  } else if (fs.existsSync(avifPath) && !FORCE) {
    avifBuf = fs.readFileSync(avifPath);
    reutilizados++;
    // En modo --check se re-codifica para comprobar que el AVIF del disco sigue
    // siendo el que produciría el pipeline con estos parámetros.
    if (CHECK) {
      const esperado = await sharp(srcBuf).avif({ quality: QUALITY, effort: EFFORT }).toBuffer();
      const a = crypto.createHash("sha256").update(avifBuf).digest("hex");
      const b = crypto.createHash("sha256").update(esperado).digest("hex");
      if (a !== b) derivas.push(`${im.key}.avif no coincide con una re-codificación actual`);
    }
  } else {
    avifBuf = await sharp(srcBuf).avif({ quality: QUALITY, effort: EFFORT }).toBuffer();
    if (!CHECK) fs.writeFileSync(avifPath, avifBuf);
    generados++;
  }

  const lqipBuf = await sharp(srcBuf)
    .resize({ width: LQIP_W })
    .webp({ quality: 45, effort: 6, smartSubsample: true })
    .toBuffer();

  // Solo se pesan y se miden las imágenes que sí llevan AVIF: mezclar las tres
  // planchas excluides inflaría el ahorro aparente (su AVIF no existe).
  if (avifBuf) {
    const d = await perdida(srcBuf, avifBuf);
    if (d.mean > peorMedia) {
      peorMedia = d.mean;
      peorArchivo = im.key;
    }
    if (d.max > peorMax) peorMax = d.max;

    webpTotal += srcBuf.length;
    avifTotal += avifBuf.length;
  }

  entries.push({
    key: im.key,
    w: meta.width,
    h: meta.height,
    ratio: Number((meta.width / meta.height).toFixed(4)),
    lqip: `data:image/webp;base64,${lqipBuf.toString("base64")}`,
  });
}

const ts = emitirTs(entries);
const tsActual = fs.existsSync(OUT_TS) ? fs.readFileSync(OUT_TS, "utf8") : null;

if (CHECK) {
  const fallos = [];
  if (derivas.length) {
    console.error(`✗ ${derivas.length} AVIF obsoletos:`);
    for (const d of derivas) console.error("   " + d);
    fallos.push(...derivas);
  }
  if (huerfanos.length) {
    console.error(
      `✗ ${huerfanos.length} AVIF fuera del inventario (ejecuta \`npm run images\`):`,
    );
    for (const h of huerfanos) console.error("   " + h);
    fallos.push(...huerfanos);
  }
  if (tsActual !== ts) {
    // El LQIP lleva el ancho en el comentario de cabecera: si cambia LQIP_W el
    // archivo generado cambia. Se compara el cuerpo, no la cabecera.
    const cuerpo = (s) => s.slice(s.indexOf("export const IMAGE_META"));
    if (tsActual === null || cuerpo(tsActual) !== cuerpo(ts)) {
      console.error("✗ src/data/imageMeta.ts no está al día");
      fallos.push("imageMeta.ts");
    }
  }
  if (fallos.length) process.exit(1);
  console.log("✓ pipeline de imágenes al día (AVIF e imageMeta.ts coinciden)");
} else {
  fs.writeFileSync(OUT_TS, ts);
}

const ahorro = 100 - (avifTotal / webpTotal) * 100;
console.log(
  `${CHECK ? "[--check] " : ""}imágenes: ${imagenes.length} · AVIF generados: ${generados} · reutilizados: ${reutilizados}`,
);
console.log(`parámetros: quality=${QUALITY} effort=${EFFORT} lqip=${LQIP_W}px`);
console.log(
  `peso WebP: ${(webpTotal / 1024 / 1024).toFixed(2)} MB → AVIF: ${(avifTotal / 1024 / 1024).toFixed(2)} MB (−${ahorro.toFixed(1)}%) sobre ${generados + reutilizados} imágenes`,
);
console.log(
  `pérdida por píxel frente al WebP: media peor ${peorMedia.toFixed(2)}/255 (${peorArchivo}) · máxima ${peorMax}/255`,
);
console.log(
  `imageMeta.ts: ${entries.length} entradas · LQIP ${(entries.reduce((s, e) => s + e.lqip.length, 0) / 1024).toFixed(1)} KB en el bundle`,
);
console.log(
  `sin AVIF por diseño: ${SIN_AVIF.size} (${[...SIN_AVIF].join(", ")})` +
    (huerfanos.length
      ? ` · hermanos retirados en esta corrida: ${huerfanos.length}`
      : ""),
);
if (peorMedia > 4) {
  console.error("✗ la pérdida media supera 4/255: sube --quality");
  process.exit(1);
}
