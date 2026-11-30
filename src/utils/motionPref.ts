// ============================================================================
// KREM · ESSENTÍA — PREFERENCIA DE MOVIMIENTO (FASE 4)
// Única fuente de verdad del gate `prefers-reduced-motion` para la coreografía
// de scroll. Lenis, GSAP y el enrutado de anclas consultan este módulo; nada
// decide por su cuenta, de modo que respetar la preferencia es una propiedad
// del sistema y no de cada efecto.
// ============================================================================

const CONSULTA = "(prefers-reduced-motion: reduce)";

/** `true` si el usuario pide movimiento reducido (o el entorno no lo declara). */
export function prefersReducedMotion(): boolean {
  if (typeof matchMedia !== "function") return false;
  return matchMedia(CONSULTA).matches;
}

/**
 * Avisa cuando la preferencia cambia en vivo (ajustes del sistema con la
 * página abierta). Devuelve el desuscrito; en entornos sin `matchMedia`
 * devuelve un no-op para que el llamador no tenga que ramificar.
 */
export function watchReducedMotion(
  onChange: (reduced: boolean) => void,
): () => void {
  if (typeof matchMedia !== "function") return () => {};
  const mq = matchMedia(CONSULTA);
  const handler = (evento: MediaQueryListEvent) => onChange(evento.matches);
  mq.addEventListener("change", handler);
  return () => mq.removeEventListener("change", handler);
}

/**
 * Compensación vertical de la cabecera fija, en px negativos, lista para el
 * `offset` de `lenis.scrollTo`. Lee el token `--header-h` del CSS: si el token
 * no resolviera (entornos sin layout, como jsdom) devuelve 0 y el desplazamiento
 * queda sin compensar en vez de fallar.
 */
export function headerOffset(): number {
  if (typeof getComputedStyle !== "function") return 0;
  const crudo = getComputedStyle(document.documentElement).getPropertyValue(
    "--header-h",
  );
  const px = parseFloat(crudo);
  return Number.isFinite(px) ? -px : 0;
}

/**
 * ¿Hay página suficiente como para que exista scroll? En jsdom el alto del
 * documento es 0, y montar Lenis o ScrollTrigger sin scroll real solo añadiría
 * bucles de rAF sin sentido (y ruido en los tests).
 */
export function hayScrollReal(): boolean {
  return (
    typeof document !== "undefined" &&
    document.documentElement.scrollHeight > window.innerHeight
  );
}
