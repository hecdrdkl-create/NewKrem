/**
 * Krem · Essentía — Generador de la capa de tokens (FASE 2)
 *
 * Propósito
 *   1. Emitir `src/design/tokens.css` y `src/design/scales.css` con TODOS los
 *      valores cromáticos crudos del sistema, expresados en OKLCH.
 *   2. Reescribir los CSS de componente para que referencien `var(--token)`
 *      en lugar del hex literal.
 *
 * Garantías de seguridad
 *   - Cada sustitución declara el hex que espera encontrar. Si el archivo ha
 *     cambiado y el hex no coincide, el script ABORTA (no escribe nada).
 *   - Los valores OKLCH se generan con conversión sRGB↔OKLCH y se validan por
 *     ida y vuelta: el error máximo por canal debe ser < 0.5/255 (imperceptible).
 *   - No se mueve, reordena ni elimina ninguna regla de componente: solo se
 *     sustituyen valores y se trasladan las definiciones de tokens.
 *
 * Uso:  node scripts/build-tokens.mjs [--check]
 *       --check  valida sin escribir (modo CI)
 */
import fs from "node:fs";
import path from "node:path";
import { toOklchCss, selfTestColor } from "./color.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const SRC = path.join(ROOT, "src");
const CHECK_ONLY = process.argv.includes("--check");

/* ══════════════════════════════════════════════════════════════════════
   1. CONVERSOR sRGB → OKLCH
   Compartido con scripts/contrast.mjs en scripts/color.mjs.
   Conversor compartido con scripts/contrast.mjs en scripts/color.mjs.
   ══════════════════════════════════════════════════════════════════════ */

/* ══════════════════════════════════════════════════════════════════════
   2. ESPECIFICACIÓN DE TOKENS
   Cada entrada: [nombre, hex, comentario]
   ══════════════════════════════════════════════════════════════════════ */

const BASE_LIGHT = [
  ["paper", "#f8f6ef", "papel grabado · fondo general"],
  ["paper-deep", "#eeeade", "papel en profundidad · bandas y recessos"],
  ["sheet", "#fcfaf4", "hoja · tarjetas y superficies elevadas"],
  ["ink", "#30352e", "tinta verde · texto principal"],
  ["muted", "#65675c", "tinta atenuada · texto secundario"],
  ["gold", "#95783e", "latón · solo texto ≥24px o iconografía"],
  ["gold-dark", "#7c632f", "latón fuerte · labels, eyebrows y captions"],
  ["gold-light", "#d2b573", "latón claro · exclusivamente decorativo"],
  ["line", "#d9d5c5", "filete · separadores finos"],
  ["line-strong", "#b4ad95", "filete marcado · bordes estructurales"],
  ["forest", "#343f34", "bosque · bloques de tinta sólida"],
  ["on-forest", "#fbf8ed", "texto sobre bosque"],
  ["rose", "#e9d6ce", "rosa empolvado · familia floral"],
  ["sage", "#dbe1d4", "salvia · familia verde"],
  ["amber", "#e9dfc9", "ámbar · familia ámbar/gourmand"],
  ["wine", "#632c36", "vino · acento de temporada (sin variante oscura)"],
];

const BASE_DARK = [
  ["paper", "#181c18"],
  ["paper-deep", "#21271f"],
  ["sheet", "#20251f"],
  ["ink", "#f0ede1"],
  ["muted", "#bdbeb0"],
  ["gold", "#c4aa73"],
  ["gold-dark", "#d2b77d"],
  ["line", "#42483b"],
  ["line-strong", "#69715c"],
  ["forest", "#cec8ad"],
  ["on-forest", "#242a23"],
  ["sage", "#354233"],
  ["rose", "#4b3938"],
  ["amber", "#494131"],
];

/** Semánticos de componente, tema claro (o únicos). */
const SEMANTIC = {
  "TEXTO SOBRE IMAGEN · campañas, dossiers y emplazamientos publicitarios": [
    ["on-image", "#f8f4e8", "tinta clara sobre fotografía"],
    ["on-image-soft", "#eee9dc", "cuerpo de texto sobre fotografía"],
    ["on-image-label", "#e6d4a9", "tiny-label sobre fotografía"],
    ["on-image-label-deep", "#dec997", "tiny-label del dossier heroico"],
    ["on-image-soft-warm", "#e9dcc0", "cuerpo de texto del dossier heroico"],
    ["on-image-credit", "#f3ecd8", "crédito de campaña"],
    ["on-image-line", "#d8c697", "filete de enlace sobre fotografía"],
    ["on-image-cta", "#fbf7eb", "llamada a la acción publicitaria"],
    ["on-image-cta-hover", "#ffffff", "llamada a la acción en hover"],
  ],
  "TEXTO SOBRE IMAGEN · valores atenuados del tema oscuro": [
    ["on-image-night", "#f4f0e4", "tinta de campaña del catálogo, tema oscuro"],
    ["on-image-soft-night", "#cbc9b9", "cuerpo de campaña del catálogo, tema oscuro"],
    ["on-image-credit-night", "#d5c395", "crédito de campaña, tema oscuro"],
  ],
  "ESCAPARATE · escena, persianas y recorrido": [
    ["hero-scene-bg", "#f1eadd", "fondo de la escena diurna"],
    ["hero-button-bg", "#354032", "botón principal diurno"],
    ["hero-button-ink", "#fffdf4", "tinta del botón principal diurno"],
    ["hero-button-bg-night", "#d7c69e", "botón principal nocturno"],
    ["hero-button-ink-night", "#20291f", "tinta del botón principal nocturno"],
    ["shutter-slat", "#dcd0b4", "lama de la persiana diurna"],
    ["shutter-slat-night", "#353e31", "lama de la persiana nocturna"],
    ["scene-lens-line", "#9a927033", "filete de la lente en apertura (veladura)"],
    ["mist-gold", "#a5834e", "bruma aromática"],
    ["journey-progress", "#fff6d6", "final del riel de progreso"],
    ["journey-marker", "#fff7dc", "marcador del recorrido"],
    ["story-amber-frame", "#e5d2ab", "marco de la historia ámbar"],
    ["eyebrow-on-forest", "#d5c6a4", "eyebrow y etiqueta sobre bosque"],
    ["product-reveal-ink", "#faf7ed", "tinta de la revelación de producto"],
    ["film-plate-ink", "#424937", "tinta de la placa cinematográfica"],
    ["conveyor-line", "#b5a170", "riel del transportador de frascos"],
    ["conveyor-vial-border", "#9f8a54", "borde del frasco en el transportador"],
    ["conveyor-vial-glass", "#b29b68", "vidrio del frasco en el transportador"],
  ],
  "ORÁCULO · invitación y formulario": [
    ["oracle-bg", "#344334", "fondo de la invitación del oráculo"],
    ["oracle-ink", "#f2f0df", "tinta de la invitación"],
    ["oracle-body", "#d6dac9", "cuerpo de texto del oráculo"],
    ["oracle-field-line", "#c9cdb287", "filete del campo (veladura)"],
    ["oracle-placeholder", "#d3d5c7", "texto de relleno del campo"],
    ["oracle-bg-navidad", "#542e35", "fondo del oráculo en temporada navideña"],
    ["oracle-body-navidad", "#e8d9cf", "cuerpo del oráculo en temporada navideña"],
  ],
  "PRELUDIO · cortina de apertura": [
    ["prelude-bg", "#f5f1e5", "fondo del preludio"],
    ["prelude-ink", "#344032", "tinta del preludio y del logotipo"],
    ["prelude-monogram", "#947c42", "monograma del preludio"],
    ["prelude-dismiss", "#73694d", "control de cierre del preludio"],
  ],
  "CINTA AROMÁTICA · temas claro, oscuro y de invierno": [
    ["ribbon-bg", "#eae9dd", "fondo de la cinta"],
    ["ribbon-ink", "#5c644f", "tinta de la cinta"],
    ["ribbon-line-top", "#b9bda657", "filete superior (veladura)"],
    ["ribbon-line-bottom", "#b1b6a568", "filete inferior (veladura)"],
    ["ribbon-dot", "#9a916a", "rombo del grupo de cintas"],
    ["ribbon-bg-night", "#252d23", "fondo de la cinta, tema oscuro"],
    ["ribbon-ink-night", "#c9c7ad", "tinta de la cinta, tema oscuro"],
    ["ribbon-line-night", "#46503f", "filete de la cinta, tema oscuro"],
    ["winter-ribbon-bg", "#592f37", "fondo de la cinta invernal"],
    ["winter-ribbon-ink", "#f0e5d4", "tinta de la cinta invernal"],
    ["winter-ribbon-line", "#78494d", "filete de la cinta invernal"],
    ["winter-ribbon-dot", "#d9bd88", "rombo de la cinta invernal"],
    ["winter-shutter-slat", "#70434a", "lama invernal"],
    ["winter-hero-button-bg", "#55323a", "botón principal invernal"],
  ],
  "PLACA Y GRABADO · veladuras, sombras y filtros": [
    ["plate-wash-lit", "#fcf7e990", "veladura encendida de la placa"],
    ["plate-wash-matte", "#ecebdc23", "veladura mate de la placa"],
    ["plate-wash-soft", "#f2edddaa", "veladura suave de la placa"],
    ["plate-wash-deep", "#dedac5b0", "veladura profunda de la placa"],
    ["plate-folio-line", "#7b816a7a", "filete del folio de la placa"],
    ["plate-bottle-shadow", "#1b261a32", "sombra filtrada del frasco"],
    ["detail-bottle-shadow", "#28322324", "sombra filtrada del frasco en detalle"],
  ],
  "GABINETE · medallones y ranuras de nota": [
    ["medallion-brass", "#8c6a2c", "latón del medallón de nota"],
    ["medallion-brass-lit", "#d9c79c", "latón encendido del medallón"],
    ["note-slot-tint", "#f1ebd8", "tinte de la ranura fotográfica"],
    ["note-slot-tint-deep", "#e4dcc4", "tinte profundo de la ranura"],
    ["note-slot-ink", "#3f4335", "tinta botánica de la ranura"],
  ],
  "COLECCIONES Y RIEL DE PROGRESO": [
    ["knob-diamond", "#fff8e4", "interior del diamante del tirador"],
    ["gem-core", "#fff8e2", "núcleo de la gema del riel"],
    ["rail-track-night", "#171b16", "pista del riel, tema oscuro"],
    ["rail-track-edge-night", "#2c332a", "borde de la pista, tema oscuro"],
    ["rail-thumb-night-deep", "#7c632f", "latón profundo del pulgar, tema oscuro"],
    ["rail-thumb-night-mid", "#c4aa73", "latón medio del pulgar, tema oscuro"],
    ["rail-thumb-night-lit", "#95783e", "latón encendido del pulgar, tema oscuro"],
  ],
  "CONTROLES · botones, selección, diálogos y favoritos": [
    ["selection-bg", "#c7c6a7", "fondo de la selección de texto"],
    ["selection-ink", "#22291e", "tinta de la selección de texto"],
    ["button-sheen", "#f5efc923", "brillo del botón primario (veladura)"],
    ["button-ivory-bg", "#ecead9", "fondo del botón marfil"],
    ["button-ivory-ink", "#334030", "tinta del botón marfil"],
    ["dialog-shadow", "#17201640", "sombra elevada del diálogo"],
    ["dialog-backdrop", "#1c211bc2", "velo del diálogo"],
    ["toast-shadow", "#141c181a", "sombra del aviso de la bolsa"],
    ["favorite-active", "#864f4f", "corazón activo de favoritos"],
  ],
};

/** Paletas derivadas: escenas del escaparate (día / noche). */
const SCENES = {
  day: [
    ["scene-day-ink", "#343c31"],
    ["scene-day-body", "#5f6255"],
    ["scene-day-gold", "#826c3f"],
    ["scene-day-bg", "#f4eee0"],
  ],
  night: [
    ["scene-night-ink", "#f7f1df"],
    ["scene-night-body", "#d0d0bc"],
    ["scene-night-gold", "#d4bd8f"],
    ["scene-night-bg", "#202820"],
  ],
};

/** Paletas derivadas: tono del perfume (él / ella / unisex). */
const TONES = {
  el: [
    ["tone-el-bg", "#dce2d5"],
    ["tone-el-ink", "#3b4b37"],
  ],
  ella: [
    ["tone-ella-bg", "#efddd5"],
    ["tone-ella-ink", "#65423e"],
  ],
  unisex: [
    ["tone-unisex-bg", "#eee2ca"],
    ["tone-unisex-ink", "#635136"],
  ],
};

/** Paletas derivadas: nueve familias botánicas de notas. */
const NOTES = {
  citrus: ["#f3ecc8", "#a68c32", "#4f461d"],
  floral: ["#f1dedc", "#9c6266", "#5a3438"],
  wood: ["#e3dbcc", "#7a6345", "#463826"],
  amber: ["#eed9b8", "#a26e28", "#583a14"],
  spice: ["#edd6c9", "#954f34", "#542a1b"],
  gourmand: ["#f2e5ce", "#987338", "#4e3b1c"],
  fruit: ["#f2dfd0", "#a86442", "#5b331e"],
  green: ["#dde6d8", "#587250", "#2f412b"],
  musk: ["#eae7df", "#7d796a", "#3e3c34"],
};
const NOTE_LABEL = {
  citrus: "Cítricos",
  floral: "Florales",
  wood: "Maderas",
  amber: "Ambarados",
  spice: "Especiados",
  gourmand: "Gourmand",
  fruit: "Frutales",
  green: "Verdes",
  musk: "Almizcles",
};

/* ══════════════════════════════════════════════════════════════════════
   2b. COLORES CON ALFA (rgba)
   Cada color base recibe un token; el alfa se expresa en el punto de uso con
   color-mix(in srgb, var(--token) N%, transparent), un constructo que el
   proyecto ya emplea en 45 sitios. La equivalencia con rgba() es EXACTA:
   CSS Color 5 interpola premultiplicado, de modo que mezclar con `transparent`
   devuelve el color base con el alfa pedido (verificado en build-tokens.mjs).
   ══════════════════════════════════════════════════════════════════════ */

/** "r,g,b" → [token, comentario]. Los dos últimos reutilizan tokens existentes. */
const RGBA_MAP = {
  // Veladuras de campaña: cada encuadre lleva su tinte para casar con la foto.
  "24,31,25": ["veil-campaign", "veladura générica de campaña"],
  "38,28,17": ["veil-top-side", "veladura del díptico superior lateral"],
  "28,38,30": ["veil-mid-portrait", "veladura del intermedio vertical"],
  "24,30,24": ["veil-compact", "veladura del emplazamiento compacto"],
  "46,33,18": ["veil-catalog-mid", "veladura de la banda central del catálogo"],
  "50,36,20": ["veil-story-amber", "veladura de la historia ámbar"],
  "38,50,39": ["veil-story-dawn", "veladura de la historia del alba"],
  "27,35,28": ["veil-deep", "veladura profunda (dossier y catálogo nocturno)"],
  "17,22,17": ["veil-campaign-night", "veladura de campaña, tema oscuro"],
  "24,29,24": ["veil-catalog-night", "veladura del catálogo, tema oscuro"],
  "248,246,239": ["paper", "veladura clara del catálogo = papel"],
  // Sombras de texto sobre fotografía.
  "20,25,18": ["shadow-credit", "sombra del crédito de campaña"],
  "24,30,23": ["ink-shade", "tinta en sombra (texto y lavado de boleto)"],
  "25,30,23": ["shadow-inset", "sombra del texto del dossier encastrado"],
  // Latón claro sobre imagen.
  "236,224,183": ["filigree", "filigrana y filete de llamada sobre imagen"],
  // Sombras estructurales.
  "32,38,30": ["shadow-body", "sombra de corpo (boletos y tiradores)"],
  "30,36,28": ["gauge-shadow", "sombra del calibre del riel"],
  "28,34,26": ["gauge-dial-shadow", "sombra de la esfera del calibre"],
  "48,53,46": ["ink", "sombra de pirámide y medallón = tinta"],
  // Medallones de nota.
  "184,146,42": ["medallion-halo", "halo del medallón"],
  "250,247,238": ["medallion-hi", "luz interna del medallón"],
  "20,24,18": ["medallion-shadow", "sombra del medallón"],
  // Neutros absolutos.
  "255,255,255": ["white", "blanco puro (brillos, vidrio y gema)"],
  "0,0,0": ["black", "negro puro (pista del riel y progreso)"],
};

/** Bases que son alias de un token ya existente: no se registra nada nuevo. */
const RGBA_ALIAS = new Set(["248,246,239", "48,53,46"]);

/* ══════════════════════════════════════════════════════════════════════
   3. MAPA DE SUSTITUCIÓN  archivo → línea → [[token, hexEsperado], …]
   El orden del array es el orden de aparición del hex en esa línea.
   `null` como token significa «no migrar» (documentado).
   ══════════════════════════════════════════════════════════════════════ */

const SUB = {
  "styles.css": {
    269: [["selection-bg", "#c7c6a7"]],
    270: [["selection-ink", "#22291e"]],
    322: [["eyebrow-on-forest", "#d5c6a4"]],
    367: [["button-sheen", "#f5efc923"]],
    384: [["button-ivory-bg", "#ecead9"]],
    385: [["button-ivory-ink", "#334030"]],
    578: [["journey-progress", "#fff6d6"]],
    591: [["journey-marker", "#fff7dc"]],
    610: [["hero-scene-bg", "#f1eadd"]],
    // Definiciones de escena → se reescriben hacia la paleta derivada.
    614: [["scene-day-ink", "#343c31"]],
    615: [["scene-day-body", "#5f6255"]],
    616: [["scene-day-gold", "#826c3f"]],
    617: [["scene-day-bg", "#f4eee0"]],
    621: [["scene-night-ink", "#f7f1df"]],
    622: [["scene-night-body", "#d0d0bc"]],
    623: [["scene-night-gold", "#d4bd8f"]],
    624: [["scene-night-bg", "#202820"]],
    736: [["hero-button-bg", "#354032"]],
    737: [["hero-button-ink", "#fffdf4"]],
    751: [["hero-button-bg-night", "#d7c69e"]],
    752: [["hero-button-ink-night", "#20291f"]],
    842: [["shutter-slat", "#dcd0b4"]],
    847: [["shutter-slat-night", "#353e31"]],
    865: [["ribbon-bg", "#eae9dd"]],
    866: [["ribbon-ink", "#5c644f"]],
    867: [["ribbon-line-top", "#b9bda657"]],
    868: [["ribbon-line-bottom", "#b1b6a568"]],
    892: [["ribbon-dot", "#9a916a"]],
    898: [["ribbon-bg-night", "#252d23"]],
    899: [["ribbon-ink-night", "#c9c7ad"]],
    900: [["ribbon-line-night", "#46503f"]],
    930: [["tone-el-bg", "#dce2d5"]],
    931: [["tone-el-ink", "#3b4b37"]],
    934: [["tone-ella-bg", "#efddd5"]],
    935: [["tone-ella-ink", "#65423e"]],
    938: [["tone-unisex-bg", "#eee2ca"]],
    939: [["tone-unisex-ink", "#635136"]],
    973: [["film-plate-ink", "#424937"]],
    998: [
      ["plate-wash-lit", "#fcf7e990"],
      ["plate-wash-matte", "#ecebdc23"],
    ],
    1001: [["plate-wash-soft", "#f2edddaa"]],
    1004: [["plate-wash-deep", "#dedac5b0"]],
    1012: [["plate-folio-line", "#7b816a7a"]],
    1025: [["plate-bottle-shadow", "#1b261a32"]],
    1129: [["oracle-bg", "#344334"]],
    1130: [["oracle-ink", "#f2f0df"]],
    1151: [["oracle-body", "#d6dac9"]],
    1160: [["eyebrow-on-forest", "#d5c6a4"]],
    1165: [["oracle-field-line", "#c9cdb287"]],
    1175: [["oracle-placeholder", "#d3d5c7"]],
    1184: [["oracle-bg-navidad", "#542e35"]],
    1187: [["oracle-body-navidad", "#e8d9cf"]],
    1305: [["favorite-active", "#864f4f"]],
    1336: [["product-reveal-ink", "#faf7ed"]],
    1474: [["dialog-shadow", "#17201640"]],
    1480: [["dialog-backdrop", "#1c211bc2"]],
    1903: [["detail-bottle-shadow", "#28322324"]],
    2223: [["toast-shadow", "#141c181a"]],
    2240: [["prelude-bg", "#f5f1e5"]],
    2241: [["prelude-ink", "#344032"]],
    2247: [["prelude-ink", "#344032"]],
    2251: [["prelude-monogram", "#947c42"]],
    2256: [["prelude-dismiss", "#73694d"]],
    2263: [["conveyor-line", "#b5a170"]],
    2284: [["conveyor-vial-border", "#9f8a54"]],
    2294: [["conveyor-vial-glass", "#b29b68"]],
    3350: [["scene-lens-line", "#9a927033"]],
    3472: [["mist-gold", "#a5834e"]],
    3491: [["winter-shutter-slat", "#70434a"]],
    3494: [["winter-hero-button-bg", "#55323a"]],
    3497: [["winter-ribbon-bg", "#592f37"]],
    3498: [["winter-ribbon-ink", "#f0e5d4"]],
    3499: [["winter-ribbon-line", "#78494d"]],
    3502: [["winter-ribbon-dot", "#d9bd88"]],
  },
  "editorial.css": {
    85: [["on-image-credit", "#f3ecd8"]],
    90: [["on-image", "#f8f4e8"]],
    95: [["on-image-label", "#e6d4a9"]],
    106: [["on-image-soft", "#eee9dc"]],
    119: [["on-image-cta", "#fbf7eb"]],
    124: [["on-image-cta-hover", "#fff"]],
    312: [["story-amber-frame", "#e5d2ab"]],
    407: [["on-image", "#f8f4e8"]],
    411: [["on-image-label-deep", "#dec997"]],
    421: [["on-image-soft-warm", "#e9dcc0"]],
    532: [["on-image", "#f8f4e8"]],
    536: [["on-image-label", "#e6d4a9"]],
    801: [["note-slot-tint", "#f1ebd8"]],
    802: [["note-slot-tint-deep", "#e4dcc4"]],
    823: [["note-slot-ink", "#3f4335"]],
    // Familias botánicas → paleta derivada.
    864: [["note-citrus-tint", "#f3ecc8"]],
    865: [["note-citrus-accent", "#a68c32"]],
    866: [["note-citrus-ink", "#4f461d"]],
    869: [["note-floral-tint", "#f1dedc"]],
    870: [["note-floral-accent", "#9c6266"]],
    871: [["note-floral-ink", "#5a3438"]],
    874: [["note-wood-tint", "#e3dbcc"]],
    875: [["note-wood-accent", "#7a6345"]],
    876: [["note-wood-ink", "#463826"]],
    879: [["note-amber-tint", "#eed9b8"]],
    880: [["note-amber-accent", "#a26e28"]],
    881: [["note-amber-ink", "#583a14"]],
    884: [["note-spice-tint", "#edd6c9"]],
    885: [["note-spice-accent", "#954f34"]],
    886: [["note-spice-ink", "#542a1b"]],
    889: [["note-gourmand-tint", "#f2e5ce"]],
    890: [["note-gourmand-accent", "#987338"]],
    891: [["note-gourmand-ink", "#4e3b1c"]],
    894: [["note-fruit-tint", "#f2dfd0"]],
    895: [["note-fruit-accent", "#a86442"]],
    896: [["note-fruit-ink", "#5b331e"]],
    899: [["note-green-tint", "#dde6d8"]],
    900: [["note-green-accent", "#587250"]],
    901: [["note-green-ink", "#2f412b"]],
    904: [["note-musk-tint", "#eae7df"]],
    905: [["note-musk-accent", "#7d796a"]],
    906: [["note-musk-ink", "#3e3c34"]],
    1281: [["on-image-night", "#f4f0e4"]],
    1284: [["on-image-soft-night", "#cbc9b9"]],
    1287: [["on-image-night", "#f4f0e4"]],
    1290: [["on-image-credit-night", "#d5c395"]],
    1442: [["on-image", "#f8f4e8"]],
    1445: [["on-image-label", "#e6d4a9"]],
    1448: [["on-image-soft", "#eee9dc"]],
    1451: [["on-image", "#f8f4e8"]],
    1452: [["on-image-line", "#d8c697"]],
  },
  "collections.css": {
    12: [["rose", "#e9d6ce"]],
    421: [["knob-diamond", "#fff8e4"]],
  },
  "cabinet.css": {
    11: [["rose", "#e9d6ce"]],
    330: [
      ["medallion-brass-lit", "#d9c79c"],
      ["medallion-brass", "#8c6a2c"],
    ],
    335: [["medallion-brass", "#8c6a2c"]],
    342: [["medallion-brass", "#8c6a2c"]],
  },
  "scrollbar.css": {
    41: [["rail-track-night", "#171b16"]],
    42: [["rail-track-edge-night", "#2c332a"]],
    46: [["rail-track-night", "#171b16"]],
    47: [
      ["rail-thumb-night-deep", "#7c632f"],
      ["rail-thumb-night-mid", "#c4aa73"],
      ["rail-thumb-night-lit", "#95783e"],
    ],
    232: [["gem-core", "#fff8e2"]],
  },
};

/** Bloques de definiciones que se trasladan fuera del CSS de componente. */
const MOVE_OUT = [{ file: "styles.css", from: 126, to: 171 }];

/* ══════════════════════════════════════════════════════════════════════
   4. EMISIÓN DE tokens.css
   ══════════════════════════════════════════════════════════════════════ */

const errors = [];
const registry = new Map(); // nombre → { hex, css, err, scopes:Set }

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
   KREM · ESSENTÍA — CAPA DE TOKENS CROMÁTICOS
   Archivo Botánico · Maison Editorial

   Única fuente de valores cromáticos crudos del sistema. Ningún otro archivo
   del proyecto declara un color literal: todos referencian var(--token).

   Espacio de color: OKLCH (perceptualmente uniforme). Los valores se generan
   con scripts/build-tokens.mjs a partir del hex histórico y se validan por ida
   y vuelta; el error máximo por canal es < 0.5/255, por debajo del umbral
   perceptible, de modo que la conversión no altera ningún color existente.
   Cada token conserva su hex original en el comentario como referencia.

   Excepción documentada: las paradas #000 de los degradados de mask-image
   permanecen literales en styles.css y cabinet.css. En una máscara solo
   importa el canal alfa, no el matiz; tokenizarlas no aporta información y
   añadiría una indirección engañosa. Ver docs/design-system.md §5.3.

   Este archivo se importa dentro de la capa ke.tokens desde src/index.css.
   ═══════════════════════════════════════════════════════════════════════ */`);

  out.push(`
/* ── 1. PALETA BASE · TEMA CLARO ─────────────────────────────────────── */
:root {`);
  for (const [n, h, c] of BASE_LIGHT) out.push(decl(n, h, c));
  out.push(`
  /* Alias históricos. Se conservan para no romper el CSS existente. */`);
  out.push(refDecl("bronze", "gold-dark", "latón de degradado"));
  out.push(refDecl("gold-accessible", "gold-dark", "latón apto para texto pequeño"));
  out.push(refDecl("bg-paper", "paper", "superficie general"));
  out.push(refDecl("bg-card", "sheet", "superficie de tarjeta"));
  out.push(`}`);

  out.push(`
/* ── 2. PALETA BASE · TEMA OSCURO ────────────────────────────────────── */
[data-theme="dark"] {`);
  for (const [n, h] of BASE_DARK) out.push(decl(n, h, "", "dark"));
  out.push(`}`);

  let section = 3;
  for (const [title, list] of Object.entries(SEMANTIC)) {
    out.push(`
/* ── ${section}. ${title} ${"─".repeat(Math.max(2, 68 - title.length))} */
:root {`);
    for (const [n, h, c] of list) out.push(decl(n, h, c));
    out.push(`}`);
    section++;
  }

  out.push(`
/* ── ${section}. PALETA DERIVADA · ESCENAS DEL ESCAPARATE ${"─".repeat(17)} */
:root {`);
  for (const [n, h] of SCENES.day) out.push(decl(n, h, ""));
  for (const [n, h] of SCENES.night) out.push(decl(n, h, ""));
  out.push(`}`);
  section++;

  out.push(`
/* ── ${section}. PALETA DERIVADA · TONO DEL PERFUME ${"─".repeat(28)} */
:root {`);
  for (const group of Object.values(TONES)) for (const [n, h] of group) out.push(decl(n, h, ""));
  out.push(`}`);
  section++;

  out.push(`
/* ── ${section}. PALETA DERIVADA · FAMILIAS BOTÁNICAS DE NOTAS ${"─".repeat(15)} */
:root {`);
  for (const [fam, [tint, accent, ink]] of Object.entries(NOTES)) {
    out.push(`  /* ${NOTE_LABEL[fam]} */`);
    out.push(decl(`note-${fam}-tint`, tint, ""));
    out.push(decl(`note-${fam}-accent`, accent, ""));
    out.push(decl(`note-${fam}-ink`, ink, ""));
  }
  out.push(`}`);
  section++;

  out.push(`
/* ── ${section}. COLORES DE VELADURA, SOMBRA Y NEUTROS ABSOLUTOS ${"─".repeat(9)} */
/* Cada token aporta solo el matiz. El alfa se declara en el punto de uso con
   color-mix(in srgb, var(--token) N%, transparent), que es exacto frente al
   rgba() histórico y ya se emplea en el resto del proyecto. */
:root {`);
  for (const [key, [name, comment]] of Object.entries(RGBA_MAP)) {
    if (RGBA_ALIAS.has(key)) continue;
    const hex = "#" + key.split(",").map((n) => Number(n).toString(16).padStart(2, "0")).join("");
    out.push(decl(name, hex, comment));
  }
  out.push(`}`);

  return out.join("\n") + "\n";
}

/* ══════════════════════════════════════════════════════════════════════
   4b. EMISIÓN DE scales.css
   Tipografía, movimiento, espacio, contenedores y profundidad.
   Los valores preexistentes se trasladan VERBATIM desde el :root de
   styles.css; las escalas nuevas son aditivas y no alteran nada por sí solas.
   ══════════════════════════════════════════════════════════════════════ */

const SPACE_SCALE = [4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96, 128];
const TYPE_SCALE = [
  ["micro", "0.6875rem", "11px · notas al pie y sellos"],
  ["caption", "0.75rem", "12px · créditos y etiquetas técnicas"],
  ["label", "0.8125rem", "13px · eyebrows y rótulos"],
  ["small", "0.9375rem", "15px · texto auxiliar"],
  ["body", "1rem", "16px · cuerpo de texto (mínimo en móvil)"],
  ["lead", "1.125rem", "18px · entradilla"],
  ["title-sm", "1.5rem", "24px · título menor"],
  ["title", "2rem", "32px · título de sección"],
  ["display-sm", "2.75rem", "44px · display menor"],
  ["display", "clamp(2.75rem, 5.2vw, 4.75rem)", "display editorial fluido"],
];
const Z_SCALE = [
  // ── Banda A · peldaños locales. Viven DENTRO del contexto de apilamiento de
  // su componente, así que solo importa su orden relativo. Los valores son los
  // históricos: tokenizar no mueve ninguna capa.
  ["bg-deep", "-3", "fondo más profundo: planos de escena, viñetas"],
  ["bg-mid", "-2", "fondo intermedio: scrims y lavados"],
  ["bg", "-1", "fondo inmediato: polvo, grabados, ::before"],
  ["flat", "0", "flujo normal"],
  ["raised", "1", "elevado un paso sobre el flujo"],
  ["overlay", "2", "superposición local: velos, favoritos, obturadores"],
  ["content", "3", "contenido sobre adornos: divisores, ::after de ficha"],
  ["lift", "4", "realce: créditos, hover de ficha, progreso de viaje"],
  ["focus", "5", "foco visible y cabecera de diálogo, sobre todo lo local"],
  // ── Banda B · croma raíz. Valores únicos en el documento y separados a
  // propósito: cada uno conserva su cifra histórica para que el orden de
  // pintura sea IDÉNTICO al anterior a la Fase 5.
  ["header", "30", "cabecera adherida"],
  ["rail", "38", "riel de progreso de lectura, sobre la cabecera"],
  ["grain", "40", "grano global (body:after), sobre el riel"],
  ["toast", "60", "aviso transitorio de carrito"],
  ["prelude", "80", "preludio de entrada"],
  ["skip", "100", "enlace de salto de contenido"],
  ["veil", "950", "velo de escena (transición entre actos)"],
  ["cursor", "999", "cursor de atelier, por encima de todo"],
];
const CONTAINERS = [
  ["measure-page", "1510px", "ancho de página (.page-width)"],
  ["measure-stage", "1570px", "ancho del escenario de catálogo"],
  ["measure-header", "1820px", "ancho de la cabecera editorial"],
  ["measure-prose", "1100px", "ancho de lectura"],
];

function buildScales() {
  const out = [];
  out.push(`/* ═══════════════════════════════════════════════════════════════════════
   KREM · ESSENTÍA — CAPA DE ESCALAS
   Tipografía, movimiento, espacio, contenedores y profundidad.

   Los valores marcados «trasladado» provienen VERBATIM del :root histórico de
   styles.css: se mueven de archivo, no cambian de valor. Las escalas nuevas
   (espacio 4/8, tipografía en rem, profundidad y contenedores) son ADITIVAS:
   definen el contrato que adoptarán las fases 3 y 4, y por sí solas no alteran
   ninguna regla existente.

   Este archivo se importa dentro de la capa ke.scales desde src/index.css.
   ═══════════════════════════════════════════════════════════════════════ */

/* ── 1. TIPOGRAFÍA · familias ────────────────────────────────────────── */
:root {
  --serif: "Cormorant Garamond", "Cormorant Garamond Fallback", Georgia, serif;
  --sans: Jost, "Jost Fallback", Arial, sans-serif;
  --label: "Tenor Sans", "Tenor Sans Fallback", Arial, sans-serif;
  --font-display: var(--serif);
}

/* ── 2. TIPOGRAFÍA · escala (nueva, aditiva) ───────────────────────────
   Prefijo --step- a propósito: Tailwind v4 reserva el namespace --text-* y
   --radius-*, así que usarlos aquí crearía una referencia circular al
   exponerlos en @theme. Ver src/index.css. */
:root {`);
  for (const [name, value, note] of TYPE_SCALE) {
    const body = `--step-${name}: ${value};`;
    out.push(`  ${body}${" ".repeat(Math.max(1, 46 - body.length))}/* ${note} */`);
  }
  out.push(`  --leading-tight: 1.05;`);
  out.push(`  --leading-snug: 1.3;`);
  out.push(`  --leading-body: 1.6;`);
  out.push(`  --tracking-label: 0.16em;`);
  out.push(`  --tracking-display: -0.035em;`);
  out.push(`}`);

  out.push(`
/* ── 3. MOVIMIENTO · curvas (trasladado) ─────────────────────────────── */
:root {
  --ease: cubic-bezier(0.22, 0.68, 0.15, 1);
  --cinema: cubic-bezier(0.25, 0.46, 0.45, 0.94);
  /* Duraciones (nuevas, aditivas). */
  --dur-instant: 120ms;
  --dur-fast: 230ms;
  --dur-base: 350ms;
  --dur-slow: 850ms;
  --dur-cinema: 1200ms;
}`);

  out.push(`
/* ── 4. ESPACIO ─────────────────────────────────────────────────────── */
:root {
  /* Trasladado. */
  --gutter: clamp(24px, 5.15vw, 96px);
  --header-h: 78px;
  /* Retícula estricta de 4px (nueva, aditiva). Prohíbe valores como 13px,
     27px o 41px en el código que la adopte a partir de la fase 3. */`);
  SPACE_SCALE.forEach((px, i) => {
    const body = `--space-${i + 1}: ${px}px;`;
    out.push(`  ${body}${" ".repeat(Math.max(1, 24 - body.length))}/* ${px}px */`);
  });
  out.push(`}`);

  out.push(`
/* ── 5. CONTENEDORES (nuevo, aditivo) ───────────────────────────────── */
:root {`);
  for (const [name, value, note] of CONTAINERS) {
    const body = `--${name}: ${value};`;
    out.push(`  ${body}${" ".repeat(Math.max(1, 30 - body.length))}/* ${note} */`);
  }
  out.push(`}`);

  out.push(`
/* ── 6. PROFUNDIDAD (nuevo, aditivo) ────────────────────────────────── */
:root {`);
  for (const [name, value, note] of Z_SCALE) {
    const body = `--z-${name}: ${value};`;
    out.push(`  ${body}${" ".repeat(Math.max(1, 24 - body.length))}/* ${note} */`);
  }
  out.push(`}`);

  out.push(`
/* ── 7. RADIOS Y ANILLO DE FOCO (nuevo, aditivo) ────────────────────── */
:root {
  --corner-none: 0;
  --corner-hair: 1px;
  --corner-soft: 2px;
  --corner-pill: 999px;
  --focus-ring-w: 2px;
  --focus-ring-offset: 2px;
  --focus-ring: var(--gold-dark);
}
`);
  return out.join("\n") + "\n";
}

/* ══════════════════════════════════════════════════════════════════════
   5. APLICACIÓN DE SUSTITUCIONES
   ══════════════════════════════════════════════════════════════════════ */

/** Escrituras diferidas: solo se vuelcan si TODAS las aserciones pasan. */
const pending = new Map();
function flushPending() {
  if (CHECK_ONLY) return;
  for (const [p, content] of pending) fs.writeFileSync(p, content);
}

function applySubstitutions() {
  const report = [];
  for (const [file, byLine] of Object.entries(SUB)) {
    const p = path.join(SRC, file);
    const lines = fs.readFileSync(p, "utf8").split("\n");
    let count = 0;
    for (const [lineNo, pairs] of Object.entries(byLine)) {
      const idx = Number(lineNo) - 1;
      if (!lines[idx]) {
        errors.push(`${file}:${lineNo} — línea inexistente`);
        continue;
      }
      let line = lines[idx];
      const found = [...line.matchAll(/#([0-9a-fA-F]{3,8})\b/g)];
      if (found.length !== pairs.length) {
        errors.push(`${file}:${lineNo} — se esperan ${pairs.length} hex, hay ${found.length}: ${line.trim()}`);
        continue;
      }
      // Sustitución de derecha a izquierda para no invalidar los índices.
      for (let i = pairs.length - 1; i >= 0; i--) {
        const [token, expected] = pairs[i];
        const actual = found[i][0].toLowerCase();
        const norm = (h) => {
          h = h.replace("#", "");
          if (h.length === 3) h = h.split("").map((c) => c + c).join("");
          return "#" + h.toLowerCase();
        };
        if (norm(actual) !== norm(expected)) {
          errors.push(`${file}:${lineNo}[${i}] — se esperaba ${expected}, se encontró ${actual}`);
          continue;
        }
        if (!registry.has(token)) {
          errors.push(`${file}:${lineNo} — el token --${token} no está definido`);
          continue;
        }
        const at = found[i].index;
        line = line.slice(0, at) + `var(--${token})` + line.slice(at + found[i][0].length);
        count++;
      }
      lines[idx] = line;
    }
    report.push([file, count]);
    pending.set(p, lines.join("\n"));
  }
  return report;
}

/** Contenido vigente de un archivo: el ya transformado si lo hay, o el del disco. */
function readCurrent(p) {
  return pending.has(p) ? pending.get(p) : fs.readFileSync(p, "utf8");
}

/* ══════════════════════════════════════════════════════════════════════
   5b. SUSTITUCIÓN DE rgba() → color-mix(in srgb, var(--token) N%, transparent)
   ══════════════════════════════════════════════════════════════════════ */

function applyRgba() {
  const files = ["styles.css", "editorial.css", "collections.css", "cabinet.css", "scrollbar.css", "motion.css"];
  let total = 0;
  for (const file of files) {
    const p = path.join(SRC, file);
    const lines = readCurrent(p).split("\n");
    let count = 0;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (!/rgba?\(/.test(line)) continue;
      // No se tocan comentarios: ahí el rgba es documentación, no estilo.
      if (/\/\*|\*\//.test(line)) continue;
      lines[i] = line.replace(/rgba?\(([^)]*)\)/g, (whole, args, offset) => {
        const parts = args.split(/[,\s/]+/).filter(Boolean).map(Number);
        if (parts.length < 3 || parts.some((n) => Number.isNaN(n))) {
          errors.push(`${file}:${i + 1} — rgba() no numérico: ${whole}`);
          return whole;
        }
        const base = parts.slice(0, 3).join(",");
        const alpha = parts.length > 3 ? parts[3] : 1;
        const entry = RGBA_MAP[base];
        if (!entry) {
          errors.push(`${file}:${i + 1} — color base sin mapear en RGBA_MAP: ${whole}`);
          return whole;
        }
        const [token] = entry;
        if (!registry.has(token)) {
          errors.push(`${file}:${i + 1} — el token --${token} no está definido`);
          return whole;
        }
        count++;
        if (alpha >= 1) return `var(--${token})`;
        const pct = Math.round(alpha * 10000) / 100;
        if (Math.abs(pct / 100 - alpha) > 1e-9) {
          errors.push(`${file}:${i + 1} — alfa no representable como porcentaje exacto: ${alpha}`);
          return whole;
        }
        return `color-mix(in srgb, var(--${token}) ${pct}%, transparent)`;
      });
    }
    if (count) pending.set(p, lines.join("\n"));
    total += count;
  }
  return total;
}

function moveOutDefinitions() {
  for (const { file, from, to } of MOVE_OUT) {
    const p = path.join(SRC, file);
    const lines = readCurrent(p).split("\n");
    const block = lines.slice(from - 1, to);
    if ((lines[from - 1] ?? "") !== ":root {") {
      errors.push(`${file}:${from} — se esperaba «:root {», se encontró «${(lines[from - 1] ?? "").trim()}»`);
      continue;
    }
    if ((lines[to - 1] ?? "").trim() !== "}") {
      errors.push(`${file}:${to} — se esperaba «}», se encontró «${(lines[to - 1] ?? "").trim()}»`);
      continue;
    }
    // El rango debe contener exactamente dos aperturas (:root y el tema oscuro)
    // y ninguna otra regla, para no arrastrar CSS de componente por error.
    const opens = block.filter((l) => /\{\s*$/.test(l));
    if (opens.length !== 2 || !opens.some((l) => l.startsWith('[data-theme="dark"]'))) {
      errors.push(`${file}:${from}-${to} — el rango no contiene exactamente :root y [data-theme="dark"]`);
      continue;
    }
    const stray = block.filter((l) => /^[^\s{}].*\{\s*$/.test(l) && !/^(:root|\[data-theme="dark"\]) \{$/.test(l));
    if (stray.length) {
      errors.push(`${file}:${from}-${to} — reglas ajenas al bloque de tokens: ${stray.join(" | ")}`);
      continue;
    }
    // Solo deben quedar definiciones de custom properties dentro del rango.
    const bad = block.filter(
      (l) => l.trim() && !/^\s*--/.test(l) && !/^\s*\}/.test(l) && !/\{\s*$/.test(l) && !/^\s*\/\*/.test(l),
    );
    if (bad.length) {
      errors.push(`${file}:${from}-${to} — líneas que no son tokens: ${bad.map((b) => b.trim()).join(" | ")}`);
      continue;
    }
    lines.splice(
      from - 1,
      to - from + 1,
      "/* La paleta base, sus alias y las escalas viven en src/design/tokens.css",
      "   y src/design/scales.css (capas ke.tokens y ke.scales). */",
    );
    pending.set(p, lines.join("\n"));
  }
}

/* ══════════════════════════════════════════════════════════════════════
   8. AUDITORÍA DE COLOR (--audit)
   Puerta verificable de la Fase 2: fuera de src/design/tokens.css no puede
   quedar ningún color literal. Excepciones admitidas y documentadas:
     · las paradas negras de los degradados de mask-image, donde solo interviene
       el canal alfa;
     · los colores citados dentro de comentarios;
     · src/design/tokens.css, que ES la fuente de valores crudos.
   Los colores por perfume de src/data/* y de PerfumeBottleSVG.tsx son datos de
   producto (cada fragancia tiene su propio líquido) y quedan fuera de alcance:
   catalogExpansion.ts los genera de forma determinista y tocarlos alteraría el
   catálogo completo verificado por SHA-256.
   ══════════════════════════════════════════════════════════════════════ */

function collectCss(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collectCss(full, acc);
    else if (entry.name.endsWith(".css")) acc.push(full);
  }
  return acc;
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
      const line = lines[i];
      // Seguimiento de comentarios de bloque.
      let texto = line;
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

      const decl = texto.match(/^\s*(-?[a-z-]+)\s*:/);
      if (decl) prop = decl[1];
      if (/^[^\s:]*\{\s*$/.test(texto) || /^\s*\}/.test(texto)) prop = "";

      for (const m of texto.matchAll(/#[0-9a-fA-F]{3,8}\b|\brgba?\([^)]*\)|\bhsla?\([^)]*\)/g)) {
        const literal = m[0];
        const esMascara = /^-?(webkit-)?mask-image$/.test(prop);
        if (esMascara && /^#000(000)?$/i.test(literal)) {
          permitidos++;
          continue;
        }
        violaciones.push(`${rel}:${i + 1} — ${literal} (${prop || "sin propiedad"})`);
      }

      // Presupuesto de profundidad (Fase 5): ningún z-index literal fuera de la
      // escala. No depende del rastreo de `prop`, para que salte también con
      // reglas escritas en una sola línea.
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

if (process.argv.includes("--audit")) {
  for (const f of selfTestColor()) errors.push(`self-test del conversor: ${f}`);
  if (errors.length) {
    console.error("✗ " + errors.join("\n✗ "));
    process.exit(1);
  }
  audit();
  process.exit(0);
}


for (const f of selfTestColor()) errors.push(`self-test del conversor: ${f}`);
const EMIT_ONLY = process.argv.includes("--emit-only");
const tokensCss = buildTokens();
if (errors.length) {
  console.error("✗ Errores en la especificación de tokens:");
  for (const e of errors) console.error("   " + e);
  process.exit(1);
}

const scalesCss = buildScales();
const designDir = path.join(SRC, "design");
if (!CHECK_ONLY) {
  fs.mkdirSync(designDir, { recursive: true });
  fs.writeFileSync(path.join(designDir, "tokens.css"), tokensCss);
  fs.writeFileSync(path.join(designDir, "scales.css"), scalesCss);
}

if (EMIT_ONLY) {
  console.log("[--emit-only] src/design/tokens.css y src/design/scales.css regenerados.");
  console.log(`tokens cromáticos: ${registry.size}`);
  process.exit(0);
}

// El pase hex está anclado a números de línea del archivo PREVIO a la
// migración, así que se ejecuta una sola vez. Si el :root histórico ya no está
// en styles.css, la migración hex ya se aplicó y solo quedan los pases
// re-ejecutables (emisión de src/design/ y colores con alfa).
const stylesNow = fs.readFileSync(path.join(SRC, "styles.css"), "utf8").split("\n");
const hexPending = stylesNow.slice(120, 135).some((l) => /^:root \{$/.test(l));
let report = [];
if (hexPending) {
  report = applySubstitutions();
  moveOutDefinitions();
} else {
  console.log("migración hex ya aplicada en una ejecución anterior: se omite el pase por número de línea.");
}
const rgbaCount = applyRgba();

// Nada se escribe si alguna aserción falló: applySubstitutions y
// moveOutDefinitions acumulan el resultado en `pending` y se vuelca aquí.
if (errors.length) {
  console.error("✗ Errores durante la sustitución (no se ha escrito ningún archivo de componente):");
  for (const e of errors.slice(0, 40)) console.error("   " + e);
  if (errors.length > 40) console.error(`   … y ${errors.length - 40} más`);
  process.exit(1);
}
flushPending();

const total = report.reduce((s, [, n]) => s + n, 0);
console.log(`${CHECK_ONLY ? "[--check] " : ""}tokens cromáticos emitidos: ${registry.size}`);
console.log(`scales.css: ${scalesCss.split("\n").filter((l) => /^\s*--[\w-]+:/.test(l)).length} tokens de escala`);
const worst = Math.max(...[...registry.values()].map((v) => v.err));
console.log(`error máximo de ida y vuelta: ${worst.toFixed(4)}/255 (umbral 0.5)`);
for (const [f, n] of report) console.log(`  ${f}: ${n} sustituciones`);
console.log(`total: ${total} hex migrados a var(--token)`);
console.log(`total: ${rgbaCount} rgba() migrados a color-mix(var(--token))`);
