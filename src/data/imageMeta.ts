// ==========================================================================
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
  "art/hero-1920": { w: 1920, h: 1072, ratio: 1.791, lqip: "data:image/webp;base64,UklGRlAAAABXRUJQVlA4IEQAAAAQAgCdASoQAAkAA4BaJQBOgCHqW4sY2k5gAP72Cbdm92uX10TTuqU0J5W4jZawqlevoItM7xdESs4a0oMBCQf70AAAAA==" },
  "art/hero-2560": { w: 2560, h: 1429, ratio: 1.7915, lqip: "data:image/webp;base64,UklGRlAAAABXRUJQVlA4IEQAAAAQAgCdASoQAAkAA4BaJQBOgCHqW4sY2k5gAP72Cbdm92uX10TTuqU0J5W4jZawqlevsPaUUFCQ6GZW9NsAcbSfWAAAAA==" },
  "art/hero-mobile-720": { w: 720, h: 402, ratio: 1.791, lqip: "data:image/webp;base64,UklGRloAAABXRUJQVlA4IE4AAADQAQCdASoQAAkAA4BaJQBOgCBVO6zyAAD+8nBgMAle35Tavd9elcLmp79U/akSOHT1SjPCydQqRDRZqZUXAE7ju/sTlk+2tLvzvSlXAAA=" },
  "art/paper-1024": { w: 1024, h: 1024, ratio: 1, lqip: "data:image/webp;base64,UklGRioAAABXRUJQVlA4IB4AAABwAQCdASoQABAAA4BaJYwCdAF1AAD+9AGiF135EAA=" },
  "campaign/nocturne-portrait-1024": { w: 1024, h: 1536, ratio: 0.6667, lqip: "data:image/webp;base64,UklGRoAAAABXRUJQVlA4IHQAAAAQBACdASoQABgAPu1iqk2ppaQiMAgBMB2JQBfnBDc9fSsF4QjcWxqOAAD+8qm0LRe70ORx365U9Ja21Fxb31IZSO1J5OAx7lkcaHJ5/G2fMyYnhNa8jvpetnfiMbvccPDbLuLkvM6RgbyAy0NFyxaY63AAAA==" },
  "campaign/nocturne-portrait-540": { w: 540, h: 810, ratio: 0.6667, lqip: "data:image/webp;base64,UklGRnwAAABXRUJQVlA4IHAAAAAQBACdASoQABgAPu1kqk4ppaQiMAgBMB2JQBfnBDc9fSsF4QjbCwrppAD+8qm0LRe70ORx365U9Ja21Fxb31IZSO1J5OAx7lkcaHJ5/G2fJBTmp/aaVDBLamPEZY6JsHeeYTjiDOtH2FZdIs4XYAAA" },
  "campaign/nocturne-portrait-720": { w: 720, h: 1080, ratio: 0.6667, lqip: "data:image/webp;base64,UklGRn4AAABXRUJQVlA4IHIAAAAwBACdASoQABgAPu1kqk4ppaQiMAgBMB2JQBfnBDc9fSsF4Sp3xp38sFgA/vKptC0Xu9Dkcd+uVPSWttRcW99SGUjtSeTgMe5ZHGhyefxtnyQU5mqn6erVIf98pO/bMHvFMvgY607hEyHyICaxF30TQAA=" },
  "campaign/nocturne-square-600": { w: 600, h: 600, ratio: 1, lqip: "data:image/webp;base64,UklGRloAAABXRUJQVlA4IE4AAADQAQCdASoQABAAA4BaJQBdgCFUG19msAD++FFUw8XNjnriD7e5g2ySEuqVyP5xOd5g5e/8uN+tqMvVMK4n4Dxl2y+erdWyFshjhyUAAAA=" },
  "campaign/nocturne-square-900": { w: 900, h: 900, ratio: 1, lqip: "data:image/webp;base64,UklGRloAAABXRUJQVlA4IE4AAADQAQCdASoQABAAA4BaJQBdgCFeY8+4UAD++FFUw8XNjnoP+p3eGDlhs1+CwOSME0M5PcEpPdHW1GVOGhgpR+exKjY2TEX0gcNTnY4AAAA=" },
  "campaign/nocturne-wide-1200": { w: 1200, h: 670, ratio: 1.791, lqip: "data:image/webp;base64,UklGRjwAAABXRUJQVlA4IDAAAADwAQCdASoQAAkAA4BaJZQC7AEN5HRwcMAA/vd9h+XUYIRnztzJf/sXZtFXd4L6AAA=" },
  "campaign/nocturne-wide-1376": { w: 1376, h: 768, ratio: 1.7917, lqip: "data:image/webp;base64,UklGRjwAAABXRUJQVlA4IDAAAADwAQCdASoQAAkAA4BaJZQC7AEN5HRwcMAA/vd9h+XUYIRpiHC6bQlM36uOieyVAAA=" },
  "campaign/nocturne-wide-800": { w: 800, h: 447, ratio: 1.7897, lqip: "data:image/webp;base64,UklGRjwAAABXRUJQVlA4IDAAAADwAQCdASoQAAkAA4BaJZQC7AEN5HRwcMAA/vd9h+XUYIRnztzJf/sXZtFXd4AwAAA=" },
};

/** Clave de catálogo de una ruta pública («/art/hero-1920.webp» → «art/hero-1920»). */
export function imageMetaKey(src: string): string {
  return src.replace(/^\//, "").replace(/\.(webp|avif)$/, "");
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
