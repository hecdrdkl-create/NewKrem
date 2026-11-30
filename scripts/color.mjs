/**
 * Krem · Essentía — utilidades de color compartidas.
 *
 * Único conversor sRGB ↔ OKLCH del proyecto. Lo usan:
 *   · scripts/build-tokens.mjs  para generar la capa de tokens y validar que la
 *     conversión no altera ningún color (ida y vuelta < 0.5/255).
 *   · scripts/contrast.mjs      para resolver los tokens a sRGB y calcular
 *     ratios WCAG 2.x.
 *
 * Las matrices son las de la especificación OKLab/OKLCH (Björn Ottosson).
 */

export const srgbToLinear = (c) => {
  c /= 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

export const linearToSrgb = (c) => {
  const v = c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
  return v * 255;
};

/** "#rgb" | "#rrggbb" | "#rrggbbaa" → { rgb:[r,g,b], alpha } */
export function hexToRgba(hex) {
  let h = String(hex).replace("#", "").trim();
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const alpha = h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
  return { rgb: [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)), alpha };
}

/** "#rgb" | "#rrggbb" | "#rrggbbaa" → { L, C, H, alpha } con L en 0..1 */
export function hexToOklch(hex) {
  const { rgb, alpha } = hexToRgba(hex);
  const [r, g, b] = rgb.map(srgbToLinear);
  const l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b;
  const m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b;
  const s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b;
  const l_ = Math.cbrt(l);
  const m_ = Math.cbrt(m);
  const s_ = Math.cbrt(s);
  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
  const A = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
  const B = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;
  const C = Math.sqrt(A * A + B * B);
  let H = (Math.atan2(B, A) * 180) / Math.PI;
  if (H < 0) H += 360;
  return { L, C, H, alpha };
}

/** { L(0..1), C, H } → [r,g,b] en 0..255 (puede salirse del gamo sRGB). */
export function oklchToRgb({ L, C, H }) {
  const hr = (H * Math.PI) / 180;
  const a = C * Math.cos(hr);
  const b = C * Math.sin(hr);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ ** 3;
  const m = m_ ** 3;
  const s = s_ ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map(linearToSrgb);
}

const trim = (n, d) => {
  const v = n.toFixed(d);
  return v.replace(/\.?0+$/, "") || "0";
};

/** hex → expresión oklch() + error de ida y vuelta por canal. */
export function toOklchCss(hex) {
  const o = hexToOklch(hex);
  const L = Number((o.L * 100).toFixed(2));
  const C = Number(o.C.toFixed(4));
  const H = Number(o.H.toFixed(2));
  const back = oklchToRgb({ L: L / 100, C, H });
  const { rgb, alpha } = hexToRgba(hex);
  const err = Math.max(...back.map((v, i) => Math.abs(v - rgb[i])));
  const a = alpha < 1 ? ` / ${trim(Number(alpha.toFixed(3)), 3)}` : "";
  return { css: `oklch(${trim(L, 2)}% ${trim(C, 4)} ${trim(H, 2)}${a})`, err, alpha };
}

/** "oklch(97.28% 0.0095 93.57 / 0.5)" → { L(0..1), C, H, alpha } */
export function parseOklch(str) {
  const m = String(str)
    .trim()
    .match(/^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)(?:deg)?\s*(?:\/\s*([\d.]+)(%?)\s*)?\)$/i);
  if (!m) return null;
  const L = m[2] ? Number(m[1]) / 100 : Number(m[1]);
  const alpha = m[5] === undefined ? 1 : m[6] ? Number(m[5]) / 100 : Number(m[5]);
  return { L, C: Number(m[3]), H: Number(m[4]), alpha };
}

/**
 * Resuelve un color literal (hex u oklch) a sRGB.
 * Devuelve { r, g, b, alpha } en 0-255 / 0-1, o null si no es reconocible.
 */
export function parseColor(value) {
  const v = String(value).trim();
  if (v.startsWith("#")) {
    const { rgb, alpha } = hexToRgba(v);
    if (rgb.some((n) => Number.isNaN(n))) return null;
    return { r: rgb[0], g: rgb[1], b: rgb[2], alpha };
  }
  const o = parseOklch(v);
  if (!o) return null;
  const [r, g, b] = oklchToRgb(o);
  if ([r, g, b].some((n) => Number.isNaN(n))) return null;
  // Fuera de gamo sRGB: se recorta, que es lo que haría el navegador.
  const clamp = (n) => Math.min(255, Math.max(0, n));
  return { r: clamp(r), g: clamp(g), b: clamp(b), alpha: o.alpha };
}

/** Autotest del conversor contra valores de referencia conocidos. */
export function selfTestColor() {
  const casos = [
    ["#ffffff", 1, 0],
    ["#000000", 0, 0],
    ["#ff0000", 0.628, 0.2577],
    ["#00ff00", 0.8664, 0.2948],
    ["#0000ff", 0.452, 0.3132],
  ];
  const fallos = [];
  for (const [hex, eL, eC] of casos) {
    const o = hexToOklch(hex);
    if (Math.abs(o.L - eL) > 0.001 || Math.abs(o.C - eC) > 0.001) {
      fallos.push(`${hex}: L=${o.L.toFixed(4)} (esperado ${eL}) C=${o.C.toFixed(4)} (esperado ${eC})`);
    }
  }
  return fallos;
}
