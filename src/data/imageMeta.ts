// ==========================================================================
// KREM · ESSENTÍA — METADATOS DE IMAGEN
// ARCHIVO GENERADO por scripts/optimize-images.mjs. NO EDITAR A MANO.
//
// Clave: la ruta pública sin el «/» inicial y sin extensión, de modo que la
// misma entrada sirve para el WebP y para su hermano AVIF.
//
// · w / h      dimensiones intrínsecas del archivo de mayor tamaño.
// · ratio      w/h. Reservar la caja con esta relación evita el salto de
//              maquetación (CLS) mientras la imagen no ha llegado.
// · lqip       placeholder mínimo en base64 (16px de ancho) para el fundido
//              de aparición. Cuesta ~6.4 KB en total para 41 imágenes.
// ==========================================================================

export interface ImageMeta {
  /** Ancho intrínseco en px. */
  readonly w: number;
  /** Alto intrínseco en px. */
  readonly h: number;
  /** Relación de aspecto (w/h) para reservar caja y evitar CLS. */
  readonly ratio: number;
  /** Placeholder mínimo en base64 para el fundido de aparición. */
  readonly lqip: string;
}

export const IMAGE_META: Readonly<Record<string, ImageMeta>> = {
  "campaign/amber-square-1200": { w: 1200, h: 1200, ratio: 1, lqip: "data:image/webp;base64,UklGRmIAAABXRUJQVlA4IFYAAADQAQCdASoQABAAAwBSJbACdAEOY+ysAAD+60LXqvxLIIvOb6jWrNAKMYE1eRh7RmiScP+8wu22ly0cqiS7NI1vsVUoyZusPcd8RaW87QLO1bMHQAAAAA==" },
  "campaign/amber-square-360": { w: 360, h: 360, ratio: 1, lqip: "data:image/webp;base64,UklGRmIAAABXRUJQVlA4IFYAAADwAQCdASoQABAAAwBSJbACdAEObozVIAAA/utC16r8SyCLzm+o1ohJXsJiCdK6uVcGzO9tWP8YiXiKlHp2jB032KqUZM37M8B/X3I3gEM4ElbaAAAAAA==" },
  "campaign/amber-square-600": { w: 600, h: 600, ratio: 1, lqip: "data:image/webp;base64,UklGRmIAAABXRUJQVlA4IFYAAADQAQCdASoQABAAAwBSJbACdAEOY+ysAAD+60LXqvxLIIvOb6jWrNAKMYE1eRh7RmiScP+8wu22ly0cqiS7NI1vsVUoyZusPcd8RaW87QLO1bMHQAAAAA==" },
  "campaign/amber-square-900": { w: 900, h: 900, ratio: 1, lqip: "data:image/webp;base64,UklGRmIAAABXRUJQVlA4IFYAAADQAQCdASoQABAAAwBSJbACdAEOY9vgAAD+60LXqwT0yFEkOCtEwP28Ma/9pRG1EinWMbImm9LW9uFf2xmVqwMptvMd3cMrN64m+ItLedoFnatmDoAAAA==" },
  "campaign/amber-wide-1280": { w: 1280, h: 720, ratio: 1.7778, lqip: "data:image/webp;base64,UklGRl4AAABXRUJQVlA4IFIAAAAQAgCdASoQAAkAAwBSJbACdAD0j3qdURSAAP7n7G7ubuLSguJEZFfOxpEdi300jr2ayh0p0GqIx5hz1e1Yg5fOHdnxwusdjZh8udq2cWgrQAAA" },
  "campaign/amber-wide-1600": { w: 1600, h: 900, ratio: 1.7778, lqip: "data:image/webp;base64,UklGRl4AAABXRUJQVlA4IFIAAADwAQCdASoQAAkAAwBSJbACdAD0c60dXmAA/ufsbu5u5Jaf/fgCWr52NHJp1wisUL6hktdJAEtI4fDzOPnvvb6+8oekoQoeZdLr3Sfrq9meAAAA" },
  "campaign/amber-wide-480": { w: 480, h: 270, ratio: 1.7778, lqip: "data:image/webp;base64,UklGRlwAAABXRUJQVlA4IFAAAADwAQCdASoQAAkAAwBSJbACdAD0c60dXmAA/ufsbu5u4tKC4kRkV87Gjk064RWKF9QEscPgYa0iJwny4x+ufX3lD0lCFDzLpde6T9dXszwAAA==" },
  "campaign/amber-wide-800": { w: 800, h: 450, ratio: 1.7778, lqip: "data:image/webp;base64,UklGRl4AAABXRUJQVlA4IFIAAAAQAgCdASoQAAkAAwBSJbACdAD0j3qdURSAAP7n7G7ubuLSguJEZFfOxpEdi300j423kY0i1t5525yMzgpKdYfr7yh6ShCh5l0uvdJ+ur2Z4AAA" },
  "campaign/dawn-portrait-1080": { w: 1080, h: 1620, ratio: 0.6667, lqip: "data:image/webp;base64,UklGRo4AAABXRUJQVlA4IIIAAADwAwCdASoQABgAPt1cpkyopSOiMAgBEBuJZVefRhYgEEyP5FpdfzEwAP7uM5XfD58IoE8khQYNE9Ii6hr33Dw6AusXgZqtiDWsi9cnFMsRf4CR79/WRriR5PEdPgiNEj98E2XXQSi2gGr7u4PzMPKjqGUGnSuXf42gNJpGA084SAAA" },
  "campaign/dawn-portrait-360": { w: 360, h: 540, ratio: 0.6667, lqip: "data:image/webp;base64,UklGRogAAABXRUJQVlA4IHwAAACwBACdASoQABgAPt1cpkyopSOiMAgBEBuJZQCdMoAlqxh9P464I1tdjZL64IQAAP7nIR9Pg3owrN5SQlOQGCAvJp8vzF1nDMySZKs6RHvOHKutxfElshVFtmF4zsJTUxahkTfqOMCGVomhE3ilulcve+qA8N7yY084SAAA" },
  "campaign/dawn-portrait-560": { w: 560, h: 840, ratio: 0.6667, lqip: "data:image/webp;base64,UklGRogAAABXRUJQVlA4IHwAAABQBACdASoQABgAPt1cpkyopSOiMAgBEBuJZQCdMoADYJ/0B6bov7EYZpogAP7nIR9Phf7Sb1w1QJ7tpKgbn/RWNTp5PQELhWdIleuGaE4uiMDC3ZNQUewEHNPIRZeq4nkX2uOwB88jruZYI1hDLbAdasGck20//nJS8mIA" },
  "campaign/dawn-portrait-800": { w: 800, h: 1200, ratio: 0.6667, lqip: "data:image/webp;base64,UklGRo4AAABXRUJQVlA4IIIAAADwAwCdASoQABgAPt1cpkyopSOiMAgBEBuJZVewjYdAEayP5FpdfzEwAP7uM5XfD58IoE8dic0YXK4jD1DXvuHh0BdYuT/GzDWsio/jKMZk/Gp6tynaolc+ad5irF45/pwYnYPgsoQtD9nfmPpXG0sK3RclZb5uJtVLg26z3mXJCHQA" },
  "campaign/dawn-wide-1280": { w: 1280, h: 720, ratio: 1.7778, lqip: "data:image/webp;base64,UklGRlIAAABXRUJQVlA4IEYAAADQAQCdASoQAAkAAwBSJQBOgB4XDdoQAAD+8EDbxNSqL+Vjh1j368Uz1f/3iXY9DwdT+Ml1Ln1zks/kaIfT5ImO11hMAAAA" },
  "campaign/dawn-wide-480": { w: 480, h: 270, ratio: 1.7778, lqip: "data:image/webp;base64,UklGRlIAAABXRUJQVlA4IEYAAADQAQCdASoQAAkAAwBSJQBOgB4XEXVqAAD+8EDbxNSqL+Vjh1j368Uz1f/3iXY9DwdT+Ml1LpORHncrP4RyDsSGi89u8AAA" },
  "campaign/dawn-wide-800": { w: 800, h: 450, ratio: 1.7778, lqip: "data:image/webp;base64,UklGRlIAAABXRUJQVlA4IEYAAADQAQCdASoQAAkAAwBSJQBOgB4XDdoQAAD+8EDbxNSqL+Vjh1j368Uz1f/3iXY9DwdT+Ml1Ln1zks/kaIfT5ImO11hMAAAA" },
  "campaign/macro-square-360": { w: 360, h: 360, ratio: 1, lqip: "data:image/webp;base64,UklGRlYAAABXRUJQVlA4IEoAAADwAQCdASoQABAAAwBSJZgCdAEPSnHRZ4AA/vYQXy8StvRZclVHnjHrD9+oY659yGYIC2hydFPhaEFiJprGBgytpe5aKQ5agt5AAA==" },
  "campaign/macro-square-600": { w: 600, h: 600, ratio: 1, lqip: "data:image/webp;base64,UklGRlgAAABXRUJQVlA4IEwAAAAQAgCdASoQABAAAwBSJZgCdAELYBCzaigAAP72EGbp8iIAusYwFm7r4gV/9i11GMpy0dKsFROuwx5N0llu5qPcQIEvctFIcm7QgAAA" },
  "campaign/macro-square-900": { w: 900, h: 900, ratio: 1, lqip: "data:image/webp;base64,UklGRlgAAABXRUJQVlA4IEwAAADwAQCdASoQABAAAwBSJZgCdAELYBCzZgAA/vYQZunyIgC6vHAtTGco1j2ngn8dMIa20MpnE67DHk3EzllSktuLfOMJpJzKKLdAAAAA" },
  "campaign/macro-wide-1280": { w: 1280, h: 720, ratio: 1.7778, lqip: "data:image/webp;base64,UklGRkIAAABXRUJQVlA4IDYAAADwAQCdASoQAAkAAwBSJQBOgCG8E/CaVwAA/vYJtwD7E8gYt86nhOR67Lsi5vB23Bau+zgAAAA=" },
  "campaign/macro-wide-1920": { w: 1920, h: 1080, ratio: 1.7778, lqip: "data:image/webp;base64,UklGRkIAAABXRUJQVlA4IDYAAADwAQCdASoQAAkAAwBSJQBOgCG8E/CaVwAA/vYJtwD7E8gYt86nhOR67Lsi5vB23Bau+zgAAAA=" },
  "campaign/macro-wide-480": { w: 480, h: 270, ratio: 1.7778, lqip: "data:image/webp;base64,UklGRkIAAABXRUJQVlA4IDYAAADwAQCdASoQAAkAAwBSJQBOgCG8Y26wbAAA/vYJtwD7LPfPtL/R66qOsOWF2aho1Ex1YQ7XAAA=" },
  "campaign/macro-wide-800": { w: 800, h: 450, ratio: 1.7778, lqip: "data:image/webp;base64,UklGRkIAAABXRUJQVlA4IDYAAADQAQCdASoQAAkAAwBSJQBOgCG7yR34AAD+9gm3APstCFOWsPnKDeTkDdzRQJj0ca/HSat4AAA=" },
  "campaign/velvet-portrait-360": { w: 360, h: 480, ratio: 0.75, lqip: "data:image/webp;base64,UklGRpAAAABXRUJQVlA4IIQAAABwBACdASoQABUAPt1apkyopSOiMAgBEBuJZgCdMoR4GByjj+ildFWo93naAAD+38WJLIXaNSqUCpA1eYi07gdfgNsyBV3EFvsTx76Ej7AfKuuUYnK6aWTEgU2aS/yCxK6PhHynyYxXfWQqJ0BkXyKKNQ4xrza8ZE5n+FETMxRayk8AAAA=" },
  "campaign/velvet-portrait-540": { w: 540, h: 720, ratio: 0.75, lqip: "data:image/webp;base64,UklGRo4AAABXRUJQVlA4IIIAAABQBACdASoQABUAPt1apkyopSOiMAgBEBuJZgCdMoR4GByjj/3XLv3ngtCQAP7fxYkshdo1KpQKkDV5ijRjdImPdngMBQgt9iePfQkfYERZrDVe+100smJAps0l/kFiU9FcJ+c2tsEzEI87+5ESgU1ujCLtMVBJCx0xCpRqV8qNHAAA" },
  "campaign/velvet-portrait-720": { w: 720, h: 960, ratio: 0.75, lqip: "data:image/webp;base64,UklGRowAAABXRUJQVlA4IIAAAADwAwCdASoQABUAPt1apkyopSOiMAgBEBuJaACdMoABVRpNA/oP/mcgAP7fxYkshdo1KpQOIgavMUaNPM8mQvewVzPbBfqtv43DudytWrplV05fQ4rEKDDGqGdHTUmQiqnwV6cvAGSmkoooiZH4pnhGWFd2QuJaYOmtIGtYYfAAAA==" },
  "campaign/velvet-square-360": { w: 360, h: 360, ratio: 1, lqip: "data:image/webp;base64,UklGRm4AAABXRUJQVlA4IGIAAADwAQCdASoQABAAAwBSJagCdAdwB9St4AAA/vI5ZEdkO5sDO3XBxDA36HJ4DVi904+UlJmZp0oTqMeHHkHXtxW+415eWrW2Lha09/ed2eyUWbxa/NNaSkunkC0KKkW1PAAAAA==" },
  "campaign/velvet-square-600": { w: 600, h: 600, ratio: 1, lqip: "data:image/webp;base64,UklGRmwAAABXRUJQVlA4IGAAAADwAQCdASoQABAAAwBSJagCdAdwB8uSMAAA/vI5ZEdkO5sDC2wR8d8z01KZuIgOcbr+e0nlp+O7N4bEzP24kLCbVaT3QhtYqhdVYLgsn8N7kZPJX5jCa2tafsifzK9gAAA=" },
  "campaign/velvet-square-900": { w: 900, h: 900, ratio: 1, lqip: "data:image/webp;base64,UklGRmwAAABXRUJQVlA4IGAAAAAwAgCdASoQABAAAwBSJagCdAdwB85/TF3QAAD+8jlkR2Q7mwKhy1hsap1rr1NYTyzVJZDNhAuazmB+jgSxZba9qtJ7oQ2sVQuqsFwWT+G9yMnkr8xhNbWcIm/asjQAAAA=" },
  "campaign/velvet-wide-1280": { w: 1280, h: 549, ratio: 2.3315, lqip: "data:image/webp;base64,UklGRkYAAABXRUJQVlA4IDoAAADwAQCdASoQAAcAAwBSJZACdAERHxNd9QAA/vZW+RLz2DtVcOm1PZjSTXNCda2v9I/z7pLpczQznwAA" },
  "campaign/velvet-wide-1920": { w: 1920, h: 823, ratio: 2.3329, lqip: "data:image/webp;base64,UklGRkYAAABXRUJQVlA4IDoAAADwAQCdASoQAAcAAwBSJZACdAERHxNd9QAA/vZW+RLz2DtVcOm1PZjSTXNCda2v9I/z7pLpczQznwAA" },
  "campaign/velvet-wide-480": { w: 480, h: 206, ratio: 2.3301, lqip: "data:image/webp;base64,UklGRkYAAABXRUJQVlA4IDoAAADwAQCdASoQAAcAAwBSJZACdAERHzB6lAAA/vZW+RLz2DtVcOm1PVjx/k6/dzsP0Qu9JdLmaGc+AAAA" },
  "campaign/velvet-wide-800": { w: 800, h: 343, ratio: 2.3324, lqip: "data:image/webp;base64,UklGRkYAAABXRUJQVlA4IDoAAADwAQCdASoQAAcAAwBSJZACdAERHzB6lAAA/vZW+RLz2DtVcOm1PVjx/k6/dzsP0Qu9JdLmaGc+AAAA" },
  "art/atelier-mobile": { w: 980, h: 711, ratio: 1.3783, lqip: "data:image/webp;base64,UklGRlwAAABXRUJQVlA4IFAAAADwAQCdASoQAAwAAwBSJZgCdAEfOjTAz4AA/vI7FIygOEnIRtTlOyql+jx1Ec6FyU5reHgVjJGmRhujlab4GOjKk3t2jm8egkq0VPbMAMwAAA==" },
  "art/atelier": { w: 2000, h: 875, ratio: 2.2857, lqip: "data:image/webp;base64,UklGRkYAAABXRUJQVlA4IDoAAADwAQCdASoQAAcAAwBSJQBOgCHw4v3Sc4AA/vcREnybqPiOKmhG/sBLq38u8RejtUFZEx261ChGg4AA" },
  "art/el": { w: 800, h: 781, ratio: 1.0243, lqip: "data:image/webp;base64,UklGRlQAAABXRUJQVlA4IEgAAAAQAgCdASoQABAAAwBSJYwAAu0eaAz1CcAAAP7v+4VFNwnNjrh66wjHmmard/DtZhrAkkqEtBclHmAgxF7ieBHb4tf0HxXwAAA=" },
  "art/ella": { w: 800, h: 781, ratio: 1.0243, lqip: "data:image/webp;base64,UklGRlYAAABXRUJQVlA4IEoAAACwAQCdASoQABAAAwBSJZACdADxz2kIAP7q6ktoZQUOiKh5Cog6EG0BksmHTr48ams9jhJtmK2Ms+2qi5Qi8ZZ4uGQxGdjrs7sAAA==" },
  "art/floraison-mobile": { w: 980, h: 739, ratio: 1.3261, lqip: "data:image/webp;base64,UklGRlIAAABXRUJQVlA4IEYAAAAwAgCdASoQAAwAAwBSJYgCdAEN/UUx8LgIAAD+9xD7FMNTVlmJ1vTizY7qjaOpAqcxX+smkTeti5Khe5zr3LSJsjse+AAA" },
  "art/floraison": { w: 2000, h: 875, ratio: 2.2857, lqip: "data:image/webp;base64,UklGRjwAAABXRUJQVlA4IDAAAACwAQCdASoQAAcAAwBSJQBOgCFSZGwAAP73CJeHjQd4ts5FdIsHFx83e9Q2EogAAAA=" },
  "art/nocturne-mobile": { w: 980, h: 739, ratio: 1.3261, lqip: "data:image/webp;base64,UklGRkQAAABXRUJQVlA4IDgAAADwAQCdASoQAAwAAwBSJQBdgCHgHGdaNgAA/vSHI3vuW4cpQthNWPpl1ojZj1GDbYnl8gmMY3AAAA==" },
  "art/nocturne": { w: 2000, h: 875, ratio: 2.2857, lqip: "data:image/webp;base64,UklGRjgAAABXRUJQVlA4ICwAAADQAQCdASoQAAcAAwBSJYwC7AEO+C8eyAD+9o0pdIUpjDUIHOFBft0/KJwAAA==" },
  "art/unisex": { w: 800, h: 781, ratio: 1.0243, lqip: "data:image/webp;base64,UklGRl4AAABXRUJQVlA4IFIAAABQAgCdASoQABAAAwBSJbACdLoAAwjtTeqcV4AA/vBDp6/wfCZ/Rfw+ev69iEvZyYL3gYgbEhzBmQ1vGXEOxQjaRlpG+05muv832Paiu51x7wAA" },
};

/** Normaliza una ruta pública a la clave de `IMAGE_META`. */
export function imageMetaKey(src: string): string {
  return src.replace(/^\/+/, "").replace(/\.(webp|avif|jpg|jpeg|png)$/i, "");
}

/**
 * Metadatos de una imagen pública. Acepta la ruta con o sin extensión y en
 * WebP o AVIF. Devuelve `undefined` si la imagen no está catalogada, para que
 * el consumidor pueda degradar sin romper.
 */
export function getImageMeta(src: string): ImageMeta | undefined {
  return IMAGE_META[imageMetaKey(src)];
}

/**
 * Relación de aspecto lista para volcar a CSS (`aspect-ratio`), o `undefined`
 * si la imagen no está catalogada.
 */
export function imageAspectRatio(src: string): string | undefined {
  const m = getImageMeta(src);
  return m ? `${m.w} / ${m.h}` : undefined;
}
