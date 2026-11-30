// ============================================================================
// KREM · ESSENTÍA — PLACEHOLDER DE APARICIÓN (BLUR-UP)
// Convierte el LQIP catalogado en `src/data/imageMeta.ts` en un fondo listo
// para volcar sobre un <img>. Va detrás del contenido de la imagen, de modo que
// en cuanto el archivo real llega desaparece sin transición ni parpadeo.
//
// `background-size: cover` hace que el navegador escale el placeholder de 16px
// con interpolación suave: el resultado es una mancha de color fiel al encuadre
// definitivo, que es exactamente el efecto blur-up, sin necesidad de aplicar un
// filtro que también desenfocaría la imagen real.
//
// Este módulo no importa React a propósito: devuelve un objeto estructural que
// es asignable a `CSSProperties`, y así `imageMeta.ts` sigue siendo datos puros.
// ============================================================================

import { getImageMeta } from "../data/imageMeta";

/** Fondo blur-up compatible con `CSSProperties`. */
export interface PlaceholderBackground {
  backgroundImage: string;
  backgroundSize: string;
  backgroundPosition: string;
  backgroundRepeat: string;
}

/**
 * Devuelve el fondo blur-up de una imagen catalogada, o `undefined` si la ruta
 * no está en `IMAGE_META`. El consumidor puede volcarlo tal cual en `style`:
 * al ser `undefined`, React omite el atributo y no cambia nada.
 */
export function lqipBackground(src: string): PlaceholderBackground | undefined {
  const meta = getImageMeta(src);
  if (!meta) return undefined;
  return {
    backgroundImage: `url("${meta.lqip}")`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
  };
}
