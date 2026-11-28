// ==========================================================================
// KREM · ESSENTÍA — RESUMEN DE SELECCIÓN DE BOUTIQUE (HONDURAS · LEMPIRAS)
// ==========================================================================

import {
  PRESENTATIONS,
  type Perfume,
  type PresentationId,
} from "../data/catalog";

export interface CartItem {
  perfume: Perfume;
  presentation: PresentationId;
  quantity: number;
}

export function getPresentationInfo(id: PresentationId) {
  return PRESENTATIONS.find((p) => p.id === id) || PRESENTATIONS[0];
}

/** Genera un resumen editorial de la selección para guardar, copiar o imprimir. */
export function buildSelectionSummary(params: {
  items: CartItem[];
  customerName: string;
  city: string;
  giftNote: string;
  isChristmas: boolean;
}): string {
  const { items, customerName, city, giftNote, isChristmas } = params;

  const header = isChristmas
    ? "✦ KREM · ESSENTÍA · SELECCIÓN DE DICIEMBRE ✦"
    : "✦ KREM · ESSENTÍA · SELECCIÓN DE ESENCIAS ✦";

  const itemLines = items.map((item, idx) => {
    const pres = getPresentationInfo(item.presentation);
    const lineTotal = pres.price * item.quantity;
    return `${idx + 1}. ${item.perfume.name} (${item.perfume.brandName})\n   Presentación: ${pres.label} × ${item.quantity} · L ${lineTotal}`;
  });

  const total = items.reduce((sum, item) => {
    const pres = getPresentationInfo(item.presentation);
    return sum + pres.price * item.quantity;
  }, 0);

  const lines = [
    header,
    "",
    ...itemLines,
    "",
    "────────────────────",
    `TOTAL DE FRAGANCIAS: L ${total}`,
    "────────────────────",
  ];

  if (customerName.trim()) {
    lines.push(`• A nombre de: ${customerName.trim()}`);
  }
  if (city.trim()) {
    lines.push(`• Ciudad: ${city.trim()}, Honduras`);
  }
  if (giftNote.trim()) {
    lines.push(`• Nota: "${giftNote.trim()}"`);
  }

  lines.push(
    "",
    "Krem · Essentía · Una interpretación de su esencia.",
  );
  return lines.join("\n");
}
