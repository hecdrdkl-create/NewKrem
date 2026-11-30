/**
 * KREM · ESSENTÍA — SISTEMA DE CAMPAÑAS (rediseño R2)
 *
 * Una sola familia de campaña («Nocturno») con tres planchas y el héroe,
 * todas derivadas por scripts/optimize-images.mjs desde
 * design/redesign-originals/. Cada plancha declara sus anchos reales: los
 * srcset se construyen desde aquí y nunca a mano.
 *
 * El contrato antiguo de cuatro campañas y nueve emplazamientos se retiró con
 * el front viejo: sus planchas ya no existen y mentir sobre ellas sería
 * inventar arte. Si la maison produce más campañas, se añaden aquí y en JOBS
 * del pipeline, y el catálogo de imagen se regenera.
 */

export type PlateKey =
  | "hero"
  | "hero-mobile"
  | "paper"
  | "nocturne-wide"
  | "nocturne-portrait"
  | "nocturne-square";

export type PlateFormat = "wide" | "portrait" | "square";

export interface CampaignPlate {
  /** Clave de IMAGE_META sin ancho: «campaign/nocturne-wide». */
  base: string;
  /** Anchos derivados, de menor a mayor. */
  widths: readonly number[];
  formato: PlateFormat;
  /** Texto alternativo real: describe lo que la plancha muestra. */
  alt: string;
  /** Crédito de plancha, visible en el pie de figura. */
  credit: string;
}

export const PLATES: Record<PlateKey, CampaignPlate> = {
  hero: {
    base: "art/hero",
    widths: [1920, 2560],
    formato: "wide",
    alt: "Tres frascos de cristal —rosa estriado, ámbar facetado y verde— sobre una bandeja dorada de orfebrería, ante colinas grabadas, golondrinas en vuelo, ramas de laurel y un arco art déco.",
    credit: "Plancha de obertura · atelier de la maison",
  },
  "hero-mobile": {
    base: "art/hero-mobile",
    widths: [720],
    formato: "portrait",
    alt: "Detalle del frasco ámbar facetado y el frasco verde sobre la bandeja dorada, junto al arco art déco de la obertura.",
    credit: "Detalle de la obertura · atelier",
  },
  paper: {
    base: "art/paper",
    widths: [1024],
    formato: "square",
    alt: "",
    credit: "",
  },
  "nocturne-wide": {
    base: "campaign/nocturne-wide",
    widths: [800, 1200, 1376],
    formato: "wide",
    alt: "Un único frasco grabado sobre un pedestal de terciopelo verde, bajo un haz de luz cálida, entre abanicos Art Déco dorados y una pared verde profunda.",
    credit: "Campaña Nocturno · plancha ancha",
  },
  "nocturne-portrait": {
    base: "campaign/nocturne-portrait",
    widths: [540, 720, 1024],
    formato: "portrait",
    alt: "Frasco grabado con tapón de cristal de roca sobre terciopelo, enmarcado por arcos de abanico dorados y hojas de latón.",
    credit: "Campaña Nocturno · plancha vertical",
  },
  "nocturne-square": {
    base: "campaign/nocturne-square",
    widths: [600, 900],
    formato: "square",
    alt: "Viñeta cuadrada del frasco Nocturno entre hojas de latón sobre fondo verde profundo.",
    credit: "Campaña Nocturno · viñeta",
  },
};

export interface Campaign {
  id: "nocturne";
  titulo: string;
  linea: string;
  copy: string;
  plates: PlateKey[];
}

export const CAMPAIGNS: Record<"nocturne", Campaign> = {
  nocturne: {
    id: "nocturne",
    titulo: "Nocturno",
    linea: "Un solo frasco bajo un haz de latón",
    copy:
      "La campaña nocturna reduce la maison a lo esencial: un frasco grabado, un pedestal de terciopelo y un haz de luz que entra por la derecha. Los abanicos dorados no adornan: estructuran, como las yeserías de un teatro antes de la función.",
    plates: ["nocturne-wide", "nocturne-portrait", "nocturne-square"],
  },
};

export const CAMPAIGN_KEYS = ["nocturne"] as const;

/** Emplazamientos que compone el recorrido R2. */
export const AD_PLACEMENTS: Record<string, PlateKey> = {
  obertura: "hero",
  oberturaMobile: "hero-mobile",
  fondoPapel: "paper",
  interludio: "nocturne-wide",
  albumPortada: "nocturne-portrait",
  albumVineta: "nocturne-square",
};

/** srcset de una plancha en un formato de archivo. */
export function plateSrcSet(key: PlateKey, ext: "webp" | "avif"): string {
  const p = PLATES[key];
  return p.widths.map((w) => `/${p.base}-${w}.${ext} ${w}w`).join(", ");
}

/** Respaldo WebP del mayor ancho derivado. */
export function plateFallback(key: PlateKey): string {
  const p = PLATES[key];
  const mayor = p.widths[p.widths.length - 1];
  return `/${p.base}-${mayor}.webp`;
}
