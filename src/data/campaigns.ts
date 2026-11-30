// ============================================================================
// KREM · ESSENTÍA — MANIFIESTO DE CAMPAÑAS PUBLICITARIAS Y EMPLAZAMIENTOS
// Cada pieza tiene recortes artísticos y anchos reales para <picture>/srcset.
// Emplazamientos: arriba (top), costados (left-rail / right-rail), medio y pie.
// ============================================================================

export type CampaignVariantName = "wide" | "portrait" | "square";

export interface CampaignVariant {
  base: string;
  widths: number[];
  width: number;
  height: number;
}

export type CampaignKey = "velvet" | "macro" | "dawn" | "amber";

export interface Campaign {
  key: CampaignKey;
  alt: string;
  kicker: string;
  title: string;
  copy: string;
  credit: string;
  variants: Partial<Record<CampaignVariantName, CampaignVariant>>;
}

export interface AdPlacement {
  id: string;
  zone:
    | "top"
    | "mid"
    | "left-rail"
    | "right-rail"
    | "catalog-top"
    | "catalog-mid"
    | "bottom";
  campaign: CampaignKey;
  variant: CampaignVariantName;
  mobileVariant?: CampaignVariantName | null;
  eyebrow: string;
  title: string;
  copy: string;
  cta: string;
  action: "catalog" | "oracle" | "el" | "ella" | "unisex" | "brand-lattafa" | "brand-dior" | "brand-mfk";
}

const variant = (
  base: string,
  widths: number[],
  width: number,
  height: number,
): CampaignVariant => ({ base, widths, width, height });

export const CAMPAIGNS: Record<CampaignKey, Campaign> = {
  velvet: {
    key: "velvet",
    alt: "Grabado publicitario de tres frascos antiguos sobre una bandeja dorada, con colinas botánicas y golondrinas",
    kicker: "Campaña I · El repertorio",
    title: "Tres frascos, una misma luz",
    copy: "Rosa, ámbar y salvia reunidos sobre una bandeja de oro viejo: el retrato completo de la maison.",
    credit: "Plancha panorámica · 1920 × 823",
    variants: {
      wide: variant("velvet-wide", [480, 800, 1280, 1920], 1920, 823),
      portrait: variant("velvet-portrait", [360, 540, 720], 720, 960),
      square: variant("velvet-square", [360, 600, 900], 900, 900),
    },
  },
  macro: {
    key: "macro",
    alt: "Detalle ampliado de un frasco de cristal rosa con pétalos, gotas de perfume y un jardín grabado al fondo",
    kicker: "Campaña II · La materia",
    title: "El detalle que no cabe en una etiqueta",
    copy: "Cristal estriado, gotas sobre papel y pétalos de rosa: una campaña para mirar de cerca.",
    credit: "Estudio macro · 1920 × 1080",
    variants: {
      wide: variant("macro-wide", [480, 800, 1280, 1920], 1920, 1080),
      square: variant("macro-square", [360, 600, 900], 900, 900),
    },
  },
  dawn: {
    key: "dawn",
    alt: "Cartel vertical con un frasco de cristal salvia sobre pedestal dorado, rodeado de botánica y un halo de amanecer",
    kicker: "Campaña III · La primera nota",
    title: "Una aurora embotellada",
    copy: "Cítricos, jazmín y laurel alrededor de un frasco alto: la salida de una fragancia convertida en cartel.",
    credit: "Cartel de atelier · 1080 × 1620",
    variants: {
      portrait: variant("dawn-portrait", [360, 560, 800, 1080], 1080, 1620),
      wide: variant("dawn-wide", [480, 800, 1280], 1280, 720),
    },
  },
  amber: {
    key: "amber",
    alt: "Placa cuadrada con un frasco ámbar facetado rodeado de canela, dátiles, vainilla y palmeras grabadas",
    kicker: "Campaña IV · La sobremesa",
    title: "Especias bajo un sol de oro",
    copy: "Canela, dátil y resinas ordenadas como una lámina botánica de perfumería oriental.",
    credit: "Placa botánica · 1200 × 1200",
    variants: {
      square: variant("amber-square", [360, 600, 900, 1200], 1200, 1200),
      wide: variant("amber-wide", [480, 800, 1280, 1600], 1600, 900),
    },
  },
};

/**
 * Emplazamientos publicitarios distribuidos por todo el programa.
 * Para cambiar una pieza publicitaria en cualquier zona (arriba, costados,
 * entre secciones o pie), basta editar su entrada aquí.
 */
export const AD_PLACEMENTS: Record<
  "topLead" | "topSide" | "midLeft" | "midRight" | "railLeftPrimary" | "railLeftSecondary" | "railRightPrimary" | "railRightSecondary" | "catalogMid",
  AdPlacement
> = {
  topLead: {
    id: "ad-top-lead",
    zone: "top",
    campaign: "macro",
    variant: "wide",
    mobileVariant: "square",
    eyebrow: "Cartelera de apertura · 50 ml y 100 ml",
    title: "El cristal y el pétalo",
    copy: "Dos formatos pensados para acompañarte: 50 ml para lo cotidiano y 100 ml para tu tocador.",
    cta: "Ver colección Ella",
    action: "ella",
  },
  topSide: {
    id: "ad-top-side",
    zone: "top",
    campaign: "amber",
    variant: "square",
    mobileVariant: null,
    eyebrow: "Edición oriental",
    title: "Dátil, canela y oro",
    copy: "Composiciones especiadas y cálidas inspiradas en las grandes casas de Oriente.",
    cta: "Explorar Lattafa",
    action: "brand-lattafa",
  },
  midLeft: {
    id: "ad-mid-left",
    zone: "mid",
    campaign: "dawn",
    variant: "portrait",
    mobileVariant: null,
    eyebrow: "Cartel de entreacto",
    title: "Cítricos al alba",
    copy: "Bergamota, menta y laurel grabados para el clima cálido de Honduras.",
    cta: "Ver colección Él",
    action: "el",
  },
  midRight: {
    id: "ad-mid-right",
    zone: "mid",
    campaign: "velvet",
    variant: "wide",
    mobileVariant: "portrait",
    eyebrow: "Atelier Krem · Essentía",
    title: "Encuentra tu próxima firma",
    copy: "Responde con una sensación o recuerdo y deja que El Oráculo revele tus notas afines.",
    cta: "Abrir El Oráculo",
    action: "oracle",
  },
  railLeftPrimary: {
    id: "ad-rail-left-1",
    zone: "left-rail",
    campaign: "dawn",
    variant: "portrait",
    mobileVariant: null,
    eyebrow: "Flanco I · Frescura",
    title: "Luz de mañana",
    copy: "Aromas limpios y botánicos en 50 ml y 100 ml.",
    cta: "Ver frescas",
    action: "el",
  },
  railLeftSecondary: {
    id: "ad-rail-left-2",
    zone: "left-rail",
    campaign: "amber",
    variant: "square",
    mobileVariant: null,
    eyebrow: "Flanco II · Especias",
    title: "Ámbar y resinas",
    copy: "Notas cálidas para noches memorables.",
    cta: "Ver Unisex",
    action: "unisex",
  },
  railRightPrimary: {
    id: "ad-rail-right-1",
    zone: "right-rail",
    campaign: "velvet",
    variant: "portrait",
    mobileVariant: null,
    eyebrow: "Flanco III · Alta costura",
    title: "Trio de la maison",
    copy: "Ocho casas de referencia reunidas en 24 expedientes.",
    cta: "Ver Dior",
    action: "brand-dior",
  },
  railRightSecondary: {
    id: "ad-rail-right-2",
    zone: "right-rail",
    campaign: "macro",
    variant: "square",
    mobileVariant: null,
    eyebrow: "Flanco IV · Nicho",
    title: "Alquimia de autor",
    copy: "Azafrán, maderas y cristal sin etiquetas.",
    cta: "Ver MFK",
    action: "brand-mfk",
  },
  catalogMid: {
    id: "ad-catalog-mid",
    zone: "catalog-mid",
    campaign: "amber",
    variant: "wide",
    mobileVariant: "square",
    eyebrow: "Intermedio de vitrina · 50 ml · 100 ml",
    title: "Explora cada pirámide olfativa por dentro",
    copy: "Pulsa cualquier fragancia para abrir su pirámide animada, sus notas y sus acordes.",
    cta: "Consultar al Oráculo",
    action: "oracle",
  },
};

/** Ruta pública de un recorte de campaña en el formato pedido. */
function campaignUrl(v: CampaignVariant, w: number, ext: "webp" | "avif"): string {
  return `/campaign/${v.base}-${w}.${ext}`;
}

/** Construye el srcset con anchos reales, en formato WebP. */
export function campaignSrcSet(v: CampaignVariant): string {
  return v.widths
    .map((w) => `${campaignUrl(v, w, "webp")} ${w}w`)
    .join(", ");
}

/**
 * Construye el srcset con anchos reales, en formato AVIF.
 *
 * Hermano exacto de `campaignSrcSet`: mismos anchos, mismo orden, solo cambia
 * la extensión. Existe un AVIF por cada WebP (los genera
 * `scripts/optimize-images.mjs`), así que ambos srcset describen el mismo
 * conjunto de recortes y el navegador elige por soporte con `<picture>`.
 */
export function campaignSrcSetAvif(v: CampaignVariant): string {
  return v.widths
    .map((w) => `${campaignUrl(v, w, "avif")} ${w}w`)
    .join(", ");
}

/**
 * Ancho de reserva (el segundo de la lista, de peso medio). Toda variante
 * declara al menos dos anchos —comprobado contra el disco—; la guarda existe
 * solo para que el tipo no dependa de ese supuesto.
 */
function anchoDeReserva(v: CampaignVariant): number {
  const w = v.widths[Math.min(v.widths.length - 1, 1)];
  if (w === undefined) {
    throw new Error(`la variante ${v.base} no declara anchos`);
  }
  return w;
}

/** Imagen de reserva de peso medio para navegadores sin srcset. */
export function campaignFallback(v: CampaignVariant): string {
  return campaignUrl(v, anchoDeReserva(v), "webp");
}

/** Prioriza el formato pedido y cae en otro recorte disponible si no existe. */
export function pickCampaignVariant(
  campaign: Campaign,
  preferred: CampaignVariantName,
): { variant: CampaignVariant; name: CampaignVariantName } {
  const order: CampaignVariantName[] = [
    preferred,
    "wide",
    "square",
    "portrait",
  ];
  for (const name of order) {
    const found = campaign.variants[name];
    if (found) return { variant: found, name };
  }
  throw new Error(`La campaña «${campaign.key}» no tiene variantes.`);
}

export const CAMPAIGN_KEYS: CampaignKey[] = ["velvet", "macro", "dawn", "amber"];
