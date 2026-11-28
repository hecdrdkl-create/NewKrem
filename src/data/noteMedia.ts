// ============================================================================
// KREM · ESSENTÍA — REGISTRO DE IMÁGENES PARA LAS NOTAS DE LA PIRÁMIDE
// Cómo añadir tus fotos de notas olfativas:
//   1. Coloca la imagen en `public/notes/<slug>.webp` (ej: `public/notes/bergamota.webp`),
//      o bien añade una ruta personalizada en `NOTE_IMAGE_OVERRIDES` abajo.
//   2. Mientras no exista la foto para una nota, se muestra su medallón botánico
//      interactivo con su tono de familia y la ruta esperada en `data-note-src`.
// ============================================================================

export type NoteTone =
  | "citrus"
  | "floral"
  | "wood"
  | "amber"
  | "spice"
  | "gourmand"
  | "fruit"
  | "green"
  | "musk";

/**
 * Mapa opcional para asignar rutas o URLs exactas por nombre de nota.
 * Ejemplo:
 *   "Bergamota de Calabria": "/notes/bergamota-calabria.webp",
 *   "Canela de Ceilán": "/notes/canela.jpg",
 */
export const NOTE_IMAGE_OVERRIDES: Record<string, string> = {};

/** Convierte el nombre de una nota en un slug limpio de archivo. */
export function slugifyNote(note: string): string {
  return note
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Ruta esperada de la imagen para una nota (override o convención `/notes/<slug>.webp`). */
export function getNoteImageSrc(note: string): string {
  const custom = NOTE_IMAGE_OVERRIDES[note];
  if (custom) return custom;
  return `/notes/${slugifyNote(note)}.webp`;
}

/** Clasifica el matiz visual del medallón según la familia botánica de la nota. */
export function getNoteTone(note: string): NoteTone {
  const n = note
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

  if (/bergam|limon|mandarina|toronja|naranja|kumquat|lima|citric/.test(n)) {
    return "citrus";
  }
  if (/vainill|tonka|caramel|pralin|malvavisco|azucar|gourmet|golos|cacao|cafe|crema/.test(n)) {
    return "gourmand";
  }
  if (/canela|pimienta|nuez|azafran|cardamomo|jengibre|cilantro|enebro|especiad/.test(n)) {
    return "spice";
  }
  if (/ambar|resina|benjui|ladano|mirra|incienso|elemi|tabaco/.test(n)) {
    return "amber";
  }
  if (/madera|cedro|sandalo|vetiver|abedul|ebano|palo santo|musgo|papiro|akigala|amberwood|iso e|pachuli/.test(n)) {
    return "wood";
  }
  if (/pera|manzana|pina|melon|durazno|chabacano|membrillo|coco|datil|higo|cereza|ciruela|fruta|baya|grosella/.test(n)) {
    return "fruit";
  }
  if (/te verde|menta|verde|galbano|petitgrain|lavand|geranio|hoja/.test(n)) {
    return "green";
  }
  if (/almizcl|cristal|mineral|lluvia|piel|polvo/.test(n)) {
    return "musk";
  }
  return "floral";
}

export const NOTE_TONE_LABELS: Record<NoteTone, string> = {
  citrus: "Cítrico",
  floral: "Floral",
  wood: "Madera",
  amber: "Resina",
  spice: "Especia",
  gourmand: "Gourmand",
  fruit: "Frutal",
  green: "Verde",
  musk: "Almizcle",
};
