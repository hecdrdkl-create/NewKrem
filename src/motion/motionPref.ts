import { useEffect, useState } from "react";

/**
 * Gate de movimiento: ¿la persona pidió menos movimiento? Todo lo coreografiado
 * del sitio vive dentro de `@media (prefers-reduced-motion: no-preference)`;
 * este hook existe para que el JS tampoco trabaje de más cuando el gate está
 * cerrado (sin observador: todo queda visible de inmediato).
 */
export function useMotionReduced(): boolean {
  const [reduced, setReduced] = useState(
    () =>
      typeof matchMedia !== "undefined" &&
      matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const alCambiar = () => setReduced(mq.matches);
    mq.addEventListener("change", alCambiar);
    return () => mq.removeEventListener("change", alCambiar);
  }, []);
  return reduced;
}

/**
 * Revelados por scroll: añade la clase `js` al <html> (sin JS nada se oculta)
 * y marca `.reveal` con `is-visible` cuando entra al viewport. Con movimiento
 * reducido —o sin IntersectionObserver— todo queda visible en el acto: el
 * sitio completo sin movimiento es criterio de salida de R4.
 */
export function useReveals(reduced: boolean) {
  useEffect(() => {
    document.documentElement.classList.add("js");
    const nodos = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));
    if (reduced || typeof IntersectionObserver === "undefined") {
      for (const n of nodos) n.classList.add("is-visible");
      return;
    }
    const io = new IntersectionObserver(
      (entradas) => {
        for (const entrada of entradas) {
          if (!entrada.isIntersecting) continue;
          entrada.target.classList.add("is-visible");
          io.unobserve(entrada.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    for (const n of nodos) io.observe(n);
    return () => io.disconnect();
  }, [reduced]);
}
