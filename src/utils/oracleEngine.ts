// ==========================================================================
// KREM · ESSENTÍA — MOTOR DIFUSO Y RECOMENDADOR POR REGLAS ("EL ORÁCULO")
// Tolerante a tildes y errores de tipeo · Interpretación semántica en español
// ==========================================================================

import {
  BRANDS,
  PERFUMES,
  PRESENTATIONS,
  type Brand,
  type GenderId,
  type Perfume,
  type PresentationId,
  type PresentationOption,
} from "../data/catalog";

/**
 * Resuelve una presentación del catálogo con valor siempre definido.
 * `fallbackId` reproduce el respaldo que ya usaba cada llamada: el Oráculo
 * cae en 50 ml y el Oráculo de los Regalos en 100 ml. No se altera el precio
 * ni el formato resultante.
 */
function presentationById(
  id: PresentationId,
  fallbackId: PresentationId,
): PresentationOption {
  const found =
    PRESENTATIONS.find((p) => p.id === id) ??
    PRESENTATIONS.find((p) => p.id === fallbackId);
  if (found) return found;
  const [first] = PRESENTATIONS;
  if (!first) {
    throw new Error("PRESENTATIONS no puede estar vacío");
  }
  return first;
}

/** Normaliza texto: minúsculas, sin tildes ni caracteres especiales */
export function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Primera nota de un estrato, en minúscula. Devuelve cadena vacía si el estrato
 * viniera vacío, en vez de lanzar; los estratos del catálogo siempre tienen
 * notas, así que el texto resultante no cambia.
 */
function firstNote(notes: string[]): string {
  return (notes[0] ?? "").toLowerCase();
}

/** Distancia de edición Levenshtein ligera para tolerar errores de tipeo */
export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const matrix: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [
    i,
  ]);
  const head = matrix[0];
  if (head) {
    for (let j = 0; j <= b.length; j++) head[j] = j;
  }

  for (let i = 1; i <= a.length; i++) {
    const row = matrix[i];
    const prev = matrix[i - 1];
    // Siempre existen: la matriz se construye con a.length + 1 filas.
    if (!row || !prev) continue;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min(
        (prev[j] ?? 0) + 1,
        (row[j - 1] ?? 0) + 1,
        (prev[j - 1] ?? 0) + cost,
      );
    }
  }
  return matrix[a.length]?.[b.length] ?? 0;
}

/** Evalúa coincidencia difusa de un token contra un texto objetivo */
export function fuzzyTokenMatch(token: string, target: string): number {
  if (!token || !target) return 0;
  if (target.includes(token)) return 1;

  // Equivalencias fonéticas frecuentes en español (ej. savaje -> sauvage, jamra -> khamrah)
  const phoneticToken = token
    .replace(/^j/, "kh")
    .replace(/v/g, "b")
    .replace(/z/g, "s")
    .replace(/ll/g, "y");
  const phoneticTarget = target
    .replace(/v/g, "b")
    .replace(/z/g, "s")
    .replace(/ll/g, "y");

  if (
    phoneticTarget.includes(phoneticToken) ||
    phoneticTarget.includes(token)
  ) {
    return 0.9;
  }

  const words = target.split(" ");
  let best = 0;
  for (const w of words) {
    if (w.length < 3 || token.length < 3) continue;
    const dist = levenshtein(token, w);
    const maxLen = Math.max(token.length, w.length);
    const maxAllowed = maxLen >= 7 ? 2 : 1;
    if (dist <= maxAllowed) {
      best = Math.max(best, 1 - dist / maxLen);
    }
  }
  return best;
}

/** Búsqueda rápida para la Topbar y el catálogo (marcas + perfumes) */
export function quickSearchCatalog(rawQuery: string): {
  brands: Brand[];
  perfumes: Perfume[];
} {
  const q = normalizeText(rawQuery);
  if (!q) return { brands: [], perfumes: [] };

  const tokens = q.split(" ").filter((t) => t.length >= 2);
  if (tokens.length === 0) return { brands: [], perfumes: [] };

  const scoredBrands = BRANDS.map((brand) => {
    const haystack = normalizeText(
      `${brand.name} ${brand.category} ${brand.origin}`,
    );
    const score = tokens.reduce(
      (acc, t) => acc + fuzzyTokenMatch(t, haystack),
      0,
    );
    return { brand, score };
  })
    .filter((item) => item.score >= 0.65)
    .sort((a, b) => b.score - a.score)
    .map((item) => item.brand);

  const scoredPerfumes = PERFUMES.map((perfume) => {
    const haystack = normalizeText(
      `${perfume.name} ${perfume.inspirationRef} ${perfume.brandName} ${perfume.code} ${perfume.pyramid.top.join(" ")} ${perfume.pyramid.heart.join(" ")} ${perfume.pyramid.base.join(" ")} ${perfume.sensations.join(" ")}`,
    );
    const score = tokens.reduce(
      (acc, t) => acc + fuzzyTokenMatch(t, haystack),
      0,
    );
    return { perfume, score };
  })
    .filter((item) => item.score >= 0.68)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map((item) => item.perfume);

  return { brands: scoredBrands, perfumes: scoredPerfumes };
}

export interface OracleRecommendation {
  perfume: Perfume;
  score: number;
  reason: string;
  suggestedPresentation: PresentationId;
}

export interface OracleAnalysis {
  detectedGender?: GenderId;
  detectedBudget?: PresentationId;
  detectedMoods: string[];
  summaryLabel: string;
  results: OracleRecommendation[];
}

/** Motor semántico por reglas en español ("El Oráculo") */
export function consultOracle(rawQuery: string): OracleAnalysis {
  const q = normalizeText(rawQuery);
  if (!q) {
    const defaults = PERFUMES.filter(
      (p) => p.bestSellerRank && p.bestSellerRank <= 3,
    )
      .sort((a, b) => (a.bestSellerRank || 99) - (b.bestSellerRank || 99))
      .map((perfume) => ({
        perfume,
        score: 10,
        reason: "Seleccionado entre las esencias más aclamadas del proscenio.",
        suggestedPresentation: "50ml" as PresentationId,
      }));
    return {
      detectedMoods: [],
      summaryLabel: "Las tres joyas predilectas de nuestra vitrina",
      results: defaults,
    };
  }

  const tokens = q.split(" ").filter((t) => t.length >= 2);

  // 1. Detectar género
  let detectedGender: GenderId | undefined;
  if (
    /\b(hombre|hombres|caballero|novio|esposo|papa|padre|masculino|chico|varon)\b/.test(
      q,
    ) ||
    /\bpara\s+él\b/i.test(rawQuery)
  ) {
    detectedGender = "el";
  } else if (
    /\b(ella|mujer|mujeres|dama|novia|esposa|mama|madre|femenino|femenina|chica)\b/.test(
      q,
    )
  ) {
    detectedGender = "ella";
  } else if (/\b(unisex|ambos|compartir|neutro|pareja|cualquiera)\b/.test(q)) {
    detectedGender = "unisex";
  }

  // 2. Detectar presupuesto / tamaño en Lempiras (únicamente 50 ml y 100 ml)
  let detectedBudget: PresentationId = "50ml";
  if (
    /\b(350|l350|100\s*ml|100ml|grande|regalo\s*grande|maximo)\b/.test(q)
  ) {
    detectedBudget = "100ml";
  } else if (
    /\b(250|l250|50\s*ml|50ml|economico|pequeno|clasico|probar)\b/.test(q)
  ) {
    detectedBudget = "50ml";
  }

  // 3. Reglas semánticas de clima, ocasión y acordes
  const semanticRules: Array<{
    label: string;
    regex: RegExp;
    matchPerfume: (p: Perfume) => boolean;
    weight: number;
  }> = [
    {
      label: "frescura para el calor",
      regex:
        /\b(calor|fresco|fresca|playa|verano|sol|san pedro|sps|ceiba|choluteca|roatan|puerto|humedo|sudor)\b/,
      matchPerfume: (p) =>
        p.climates.includes("calor") ||
        p.sensations.includes("fresco") ||
        p.sensations.includes("citrico"),
      weight: 4.5,
    },
    {
      label: "magnetismo nocturno",
      regex:
        /\b(noche|nocturno|nocturna|cita|cena|fiesta|gala|seductor|sensual|frio|tegucigalpa|copan|diciembre)\b/,
      matchPerfume: (p) =>
        p.occasions.includes("noche") ||
        p.occasions.includes("gala") ||
        p.climates.includes("frio"),
      weight: 4.5,
    },
    {
      label: "elegancia de oficina y día",
      regex:
        /\b(oficina|trabajo|diario|dia|reunion|universidad|limpio|limpia|pulcro|elegante|formal)\b/,
      matchPerfume: (p) =>
        p.occasions.includes("oficina") ||
        p.sensations.includes("limpio") ||
        p.sensations.includes("elegante"),
      weight: 4,
    },
    {
      label: "dulzura envolvente y gourmand",
      regex:
        /\b(dulce|vainilla|caramelo|chocolate|cacao|coco|praline|datil|postre|gourmand|azucar|cremoso)\b/,
      matchPerfume: (p) =>
        p.sensations.some((s) =>
          [
            "dulce",
            "vainilla",
            "gourmand",
            "cacao",
            "coco",
            "cremoso",
            "caramelo",
          ].includes(s),
        ),
      weight: 5,
    },
    {
      label: "carácter amaderado y noble",
      regex:
        /\b(madera|amaderado|amaderada|sandalo|cedro|ahumado|oud|ebano|palo santo|tabaco|cuero)\b/,
      matchPerfume: (p) =>
        p.sensations.some((s) =>
          ["amaderado", "sandalo", "ahumado", "mistico"].includes(s),
        ),
      weight: 5,
    },
    {
      label: "jardín floral luminoso",
      regex:
        /\b(floral|flores|rosa|rosas|peonia|jazmin|violeta|tierno|romantico|romantica|primavera)\b/,
      matchPerfume: (p) =>
        p.sensations.some((s) =>
          ["floral", "rosa", "romantico", "tierno", "atalcado"].includes(s),
        ),
      weight: 5,
    },
    {
      label: "estela intensa y especiada",
      regex:
        /\b(intenso|intensa|fuerte|duradero|proyeccion|especiado|canela|pimienta|azafran|arabe|oriental)\b/,
      matchPerfume: (p) =>
        p.intensity === "intensa" ||
        p.category === "arabe" ||
        p.sensations.includes("especiado"),
      weight: 4.2,
    },
    {
      label: "suavidad sutil de piel",
      regex:
        /\b(suave|sutil|delicado|delicada|ligero|ligera|no empalague|relajante|atalcado)\b/,
      matchPerfume: (p) =>
        p.intensity !== "intensa" ||
        p.sensations.some((s) => ["suave", "limpio", "atalcado"].includes(s)),
      weight: 4.2,
    },
  ];

  const activeRules = semanticRules.filter((r) => r.regex.test(q));
  const detectedMoods = activeRules.map((r) => r.label);

  const stopWords = new Set([
    "algo",
    "para",
    "con",
    "que",
    "una",
    "uno",
    "unos",
    "unas",
    "del",
    "las",
    "los",
    "por",
    "el",
    "la",
    "en",
    "de",
    "un",
    "mi",
    "me",
    "como",
    "mas",
    "menos",
    "quiero",
    "busco",
    "perfume",
    "fragancia",
    "olor",
    "aroma",
    "huele",
    "huela",
  ]);
  const meaningfulTokens = tokens.filter((t) => !stopWords.has(t));

  const scored: OracleRecommendation[] = PERFUMES.map((perfume) => {
    let score = 0;
    const matchedReasons: string[] = [];

    // Puntuar género
    if (detectedGender) {
      if (perfume.gender === detectedGender) {
        score += 5.5;
      } else if (perfume.gender === "unisex") {
        score += 3;
      } else {
        score -= 4;
      }
    }

    // Puntuar reglas semánticas
    for (const rule of activeRules) {
      if (rule.matchPerfume(perfume)) {
        score += rule.weight;
        matchedReasons.push(rule.label);
      }
    }

    // Puntuar coincidencia difusa directa con nombre, marca, notas e inspiración
    const fullText = normalizeText(
      `${perfume.name} ${perfume.inspirationRef} ${perfume.brandName} ${perfume.category} ${perfume.pyramid.top.join(" ")} ${perfume.pyramid.heart.join(" ")} ${perfume.pyramid.base.join(" ")} ${perfume.sensations.join(" ")}`,
    );

    for (const token of meaningfulTokens) {
      const m = fuzzyTokenMatch(token, fullText);
      if (m >= 0.72) {
        score += m * 5.2;
      }
    }

    // Construir explicación editorial honesta y poética
    const presObj = presentationById(detectedBudget, "50ml");
    const topNote = firstNote(perfume.pyramid.top);
    const heartNote = firstNote(perfume.pyramid.heart);
    const baseNote = firstNote(perfume.pyramid.base);
    const leadAccord = perfume.accords[0];
    let reason = "";
    if (matchedReasons.length > 0) {
      reason = `Elegida por su ${matchedReasons.slice(0, 2).join(" y ")}: abre con ${topNote} sobre un fondo de ${baseNote}. Ideal en formato ${presObj.label} (L${presObj.price}).`;
    } else {
      reason = `Afinidad directa con tu búsqueda · Destaca por ${(leadAccord?.name ?? "").toLowerCase()} y notas de ${heartNote} (${presObj.label} · L${presObj.price}).`;
    }

    return {
      perfume,
      score,
      reason,
      suggestedPresentation: detectedBudget,
    };
  })
    .filter((item) => item.score > 0.8)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  // Respaldo elegante si la consulta es muy poética o abierta
  const finalResults =
    scored.length > 0
      ? scored
      : PERFUMES.slice(0, 3).map((perfume) => ({
          perfume,
          score: 1,
          reason: `Una apuesta versátil de nuestro repertorio con ${firstNote(perfume.pyramid.top)} y ${firstNote(perfume.pyramid.base)}.`,
          suggestedPresentation: detectedBudget,
        }));

  const summaryParts: string[] = [];
  if (detectedGender === "el") summaryParts.push("Para Él");
  if (detectedGender === "ella") summaryParts.push("Para Ella");
  if (detectedGender === "unisex") summaryParts.push("Unisex");
  if (detectedMoods.length > 0) summaryParts.push(detectedMoods.join(" · "));
  const presInfo = PRESENTATIONS.find((p) => p.id === detectedBudget);
  if (presInfo)
    summaryParts.push(`Sugerencia ${presInfo.label} (L${presInfo.price})`);

  return {
    // `detectedGender` es opcional en OracleAnalysis: con
    // exactOptionalPropertyTypes no se le puede asignar `undefined` explícito,
    // así que la clave se omite cuando no hubo detección. La lectura
    // `analysis.detectedGender` sigue dando `undefined` en ambos casos.
    ...(detectedGender ? { detectedGender } : {}),
    detectedBudget,
    detectedMoods,
    summaryLabel:
      summaryParts.length > 0
        ? `Lectura del Oráculo: ${summaryParts.join(" — ")}`
        : `Resultados afines a "${rawQuery.trim()}"`,
    results: finalResults,
  };
}

export type GiftRecipient = "ella" | "el" | "unisex" | "sorpresa";
export type GiftStory =
  | "terciopelo-nocturno"
  | "brisa-luminosa"
  | "dulzura-dorada"
  | "misterio-imperial";

export interface ChristmasSceneResult {
  actNumber: "ESCENA I" | "ESCENA II" | "ESCENA III";
  sceneTitle: string;
  perfume: Perfume;
  presentation: PresentationId;
  price: number;
  directorNote: string;
}

/** Generador de las 3 Escenas de Regalo para "El Oráculo de los Regalos" (Modo Navidad) */
export function consultChristmasGiftOracle(
  who: GiftRecipient,
  story: GiftStory,
  budget: PresentationId,
): ChristmasSceneResult[] {
  const pres = presentationById(budget, "100ml");

  const scored = PERFUMES.map((p) => {
    let score = 0;

    // Filtro de destinatario
    if (who === "ella") {
      score += p.gender === "ella" ? 8 : p.gender === "unisex" ? 4 : -10;
    } else if (who === "el") {
      score += p.gender === "el" ? 8 : p.gender === "unisex" ? 4 : -10;
    } else if (who === "unisex") {
      score += p.gender === "unisex" ? 9 : 2;
    } else {
      score += p.bestSellerRank ? 5 : 3;
    }

    // Filtro de historia teatral
    if (story === "terciopelo-nocturno") {
      if (p.occasions.includes("noche") || p.occasions.includes("gala"))
        score += 6;
      if (
        p.sensations.some((s) =>
          ["elegante", "seductor", "ambar", "rosa"].includes(s),
        )
      )
        score += 4;
    } else if (story === "brisa-luminosa") {
      if (p.climates.includes("calor") || p.sensations.includes("fresco"))
        score += 7;
      if (p.sensations.some((s) => ["limpio", "citrico", "suave"].includes(s)))
        score += 4;
    } else if (story === "dulzura-dorada") {
      if (
        p.sensations.some((s) =>
          ["dulce", "vainilla", "gourmand", "cacao", "canela"].includes(s),
        )
      )
        score += 8;
    } else if (story === "misterio-imperial") {
      if (p.category === "nicho" || p.category === "arabe") score += 6;
      if (
        p.sensations.some((s) =>
          ["amaderado", "especiado", "ahumado", "mistico", "azafran"].includes(
            s,
          ),
        )
      )
        score += 5;
    }

    return { perfume: p, score };
  })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const actHeaders: Array<"ESCENA I" | "ESCENA II" | "ESCENA III"> = [
    "ESCENA I",
    "ESCENA II",
    "ESCENA III",
  ];

  const sceneSubtitles = [
    "El Protagonista bajo el Telón",
    "El Giro Inesperado de Medianoche",
    "El Clásico que Permanece en la Memoria",
  ];

  // `scored` viene de `.slice(0, 3)` y ambas tablas tienen exactamente tres
  // entradas, así que la guarda nunca descarta una escena: solo evita que el
  // tipo dependa de ese supuesto.
  return scored.flatMap((item, idx) => {
    const actNumber = actHeaders[idx];
    const sceneTitle = sceneSubtitles[idx];
    if (!actNumber || !sceneTitle) return [];
    return [
      {
        actNumber,
        sceneTitle,
        perfume: item.perfume,
        presentation: budget,
        price: pres.price,
        directorNote: item.perfume.christmasScene,
      },
    ];
  });
}
