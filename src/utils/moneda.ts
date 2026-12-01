/**
 * Formato de moneda de la boutique: lempiras enteros, sin decimales, tal como
 * los escribe el catálogo («L 250»). Centralizado para que ninguna interfaz
 * invente su propio formato ni su propio precio.
 */
export function lempiras(monto: number): string {
  return `L ${monto}`;
}
