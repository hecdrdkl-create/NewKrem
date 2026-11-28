// ============================================================================
// KREM · ESSENTÍA — FACETAS DEL BUSCADOR Y DE LA VITRINA
// Marca · Colección · Categoría · Ocasión · Familia aromática (olor)
// ============================================================================

import type { CategoryId, GenderId, Perfume } from "./catalog";

export interface CatalogFilters {
  gender?: GenderId;
  brand?: string;
  category?: CategoryId;
  occasion?: string;
  family?: string;
}

export const OCCASIONS = [
  { id: "dia", label: "De día" },
  { id: "noche", label: "De noche" },
  { id: "oficina", label: "Oficina" },
  { id: "cita", label: "Una cita" },
  { id: "gala", label: "Gala" },
  { id: "diario", label: "Uso diario" },
] as const;

export interface ScentFamily {
  id: string;
  label: string;
  match: (p: Perfume) => boolean;
}

const fold = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const familyMatcher = (pattern: RegExp) => (p: Perfume) => {
  const hay = fold(
    `${p.sensations.join(" ")} ${p.accords.map((a) => a.name).join(" ")} ${p.pyramid.top.join(" ")} ${p.pyramid.heart.join(" ")} ${p.pyramid.base.join(" ")}`,
  );
  return pattern.test(hay);
};

/** Familias aromáticas para filtrar por olor. */
export const SCENT_FAMILIES: ScentFamily[] = [
  { id: "citrico", label: "Cítrico fresco", match: familyMatcher(/citric|bergam|fresco|limon|mandarin|toronja/) },
  { id: "floral", label: "Floral", match: familyMatcher(/floral|rosa|jazmin|peonia|violeta|flor/) },
  { id: "frutal", label: "Frutal", match: familyMatcher(/frutal|tropical|pera|manzana|pina|cereza|fruta/) },
  { id: "dulce", label: "Dulce gourmand", match: familyMatcher(/dulce|vainilla|gourmand|caramelo|cacao|cremos|pralin/) },
  { id: "amaderado", label: "Amaderado", match: familyMatcher(/amaderad|sandalo|cedro|vetiver|madera/) },
  { id: "especiado", label: "Especiado", match: familyMatcher(/especiad|canela|pimient|azafran|cardamomo|jengibre/) },
  { id: "ambar", label: "Ámbar oriental", match: familyMatcher(/ambar|oriental|resin|oud|incienso|mirra/) },
  { id: "almizcle", label: "Almizcle limpio", match: familyMatcher(/almizcl|atalcad|limpio|suave|piel/) },
  { id: "acuatico", label: "Acuático verde", match: familyMatcher(/acuat|verde|marin|lluvia|te\b/) },
  { id: "cuero", label: "Cuero ahumado", match: familyMatcher(/cuero|ahumad|tabaco|ebano|palo santo/) },
];

/** Aplica todas las facetas activas sobre una lista de perfumes. */
export function applyCatalogFilters(
  list: Perfume[],
  f: CatalogFilters,
): Perfume[] {
  const fam = SCENT_FAMILIES.find((x) => x.id === f.family);
  return list.filter(
    (p) =>
      (!f.gender || p.gender === f.gender) &&
      (!f.brand || p.brandId === f.brand) &&
      (!f.category || p.category === f.category) &&
      (!f.occasion || p.occasions.includes(f.occasion as Perfume["occasions"][number])) &&
      (!fam || fam.match(p)),
  );
}

export function describeFilters(f: CatalogFilters): string[] {
  const out: string[] = [];
  if (f.brand) out.push("marca");
  if (f.gender) out.push("colección");
  if (f.category) out.push("categoría");
  if (f.occasion) out.push("ocasión");
  if (f.family) out.push("aroma");
  return out;
}
