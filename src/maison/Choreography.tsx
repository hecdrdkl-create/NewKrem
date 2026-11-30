// ============================================================================
// KREM · ESSENTÍA — COREOGRAFÍA DE SCROLL (FASE 4)
//
// Dos sistemas, cargados BAJO DEMANDA con import dinámico para que el JS
// inicial no pague ni un byte de ellos (presupuesto ≤220 KB gzip):
//
//   · Lenis  — inercia de rueda y anclas con duración medida.
//   · GSAP + ScrollTrigger — scrub del héroe y revelado editorial por sección.
//
// Respeto total a `prefers-reduced-motion`: con la preferencia activa no se
// importa nada, no se crea ningún trigger y las anclas saltan al instante. El
// contenido nunca queda oculto esperando a JS: los estados iniciales los fija
// el propio GSAP con `gsap.from`, así que sin coreografía la página se ve
// completa e idéntica a hoy.
//
// Valores concretos por sección (documentados, no elegidos a ojo):
//   héroe      plancha −3,2 % y velo 0→0,28 de opacidad, scrub 0,8, de
//              «top top» a «bottom top»: la escenografía respira al subir.
//   restantes  `.eyebrow, h2, h3, .tiny-label` de cada sección: y 24 px → 0 y
//              autoAlpha 0 → 1, 0,75 s, `power2.out`, stagger 0,06 s, disparo
//              una sola vez al entrar el borde superior al 82 % del viewport.
//   anclas     1,15 s de desplazamiento con compensación de `--header-h`;
//              inmediatas en salto de contenido y con movimiento reducido.
// ============================================================================

import { useEffect, useRef } from "react";
import type Lenis from "lenis";
import { SECCIONES } from "./store";
import {
  hayScrollReal,
  headerOffset,
  prefersReducedMotion,
  watchReducedMotion,
} from "../utils/motionPref";

type ModuloGsap = typeof import("gsap");
type ModuloScrollTrigger = typeof import("gsap/ScrollTrigger");

export function useChoreography() {
  const lenisRef = useRef<Lenis | null>(null);

  // ── Lenis: inercia de rueda, anclas y pausa bajo diálogos ────────────────
  useEffect(() => {
    let vivo = true;
    let raf = 0;
    let observador: MutationObserver | null = null;
    let desuscribir = () => {};

    const bucle = (tiempo: number) => {
      lenisRef.current?.raf(tiempo);
      raf = requestAnimationFrame(bucle);
    };

    const arrancar = async () => {
      if (!vivo || prefersReducedMotion() || !hayScrollReal()) return;
      if (lenisRef.current) return;
      const { default: Lenis } = await import("lenis");
      if (!vivo || prefersReducedMotion() || !hayScrollReal()) return;
      const lenis = new Lenis({
        lerp: 0.104, // interpolación medida: suave sin sensación de deriva
        wheelMultiplier: 1,
        touchMultiplier: 1.6,
        smoothWheel: true,
      });
      lenisRef.current = lenis;
      raf = requestAnimationFrame(bucle);

      // Con un diálogo abierto el cuerpo queda bloqueado: la rueda debe
      // mover el contenido del diálogo, no la página de fondo.
      observador = new MutationObserver(() => {
        const abierto = document.body.classList.contains("ke-dialog-open");
        if (abierto) lenis.stop();
        else lenis.start();
      });
      observador.observe(document.body, {
        attributes: true,
        attributeFilter: ["class"],
      });
    };

    const detener = () => {
      cancelAnimationFrame(raf);
      observador?.disconnect();
      observador = null;
      lenisRef.current?.destroy();
      lenisRef.current = null;
    };

    void arrancar();
    // Si la preferencia cambia con la página abierta: se desmonta o se monta.
    desuscribir = watchReducedMotion((reduced) => {
      if (reduced) detener();
      else void arrancar();
    });

    return () => {
      vivo = false;
      desuscribir();
      detener();
    };
  }, []);

  // ── Anclas: un solo camino para cabecera, pie, riel y salto de contenido ──
  useEffect(() => {
    const onClick = (evento: MouseEvent) => {
      if (
        evento.defaultPrevented ||
        evento.button !== 0 ||
        evento.metaKey ||
        evento.ctrlKey ||
        evento.shiftKey ||
        evento.altKey
      )
        return;
      const origen = evento.target as Element | null;
      const ancla = origen?.closest?.('a[href^="#"]') ?? null;
      if (!ancla) return;
      const id = ancla.getAttribute("href")?.slice(1) ?? "";
      if (!id) return;
      const destino = document.getElementById(id);
      if (!destino) return;
      evento.preventDefault();
      const inmediato =
        prefersReducedMotion() || ancla.classList.contains("skip-link");
      const lenis = lenisRef.current;
      if (lenis && !inmediato) {
        lenis.scrollTo(destino, {
          offset: headerOffset(),
          duration: 1.15,
        });
      } else {
        destino.scrollIntoView({
          behavior: inmediato ? "instant" : "smooth",
          block: "start",
        });
      }
      // El hash se escribe sin salto nativo y se anuncia el cambio: el store
      // lo refleja en `?seccion=` para que la URL siga siendo compartible.
      history.pushState(null, "", `#${id}`);
      window.dispatchEvent(new Event("hashchange"));
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  // ── GSAP + ScrollTrigger: scrub del héroe y revelado por sección ──────────
  useEffect(() => {
    let vivo = true;
    let moduloGsap: ModuloGsap | null = null;
    let moduloSt: ModuloScrollTrigger | null = null;

    const arrancar = async () => {
      if (prefersReducedMotion() || !hayScrollReal()) return;
      const [gsapMod, stMod] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (!vivo || prefersReducedMotion() || !hayScrollReal()) return;
      moduloGsap = gsapMod;
      moduloSt = stMod;
      const { gsap } = gsapMod;
      gsap.registerPlugin(stMod.ScrollTrigger);

      // Héroe: la escenografía sube más despacio que el texto y el velo gana
      // presencia al salir de la portada.
      gsap.to(".hero-scene .scene-plane", {
        yPercent: -3.2,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero-scene",
          start: "top top",
          end: "bottom top",
          scrub: 0.8,
        },
      });
      gsap.fromTo(
        ".hero-scene .hero-scrim",
        { opacity: 0 },
        {
          opacity: 0.28,
          ease: "none",
          scrollTrigger: {
            trigger: ".hero-scene",
            start: "top top",
            end: "bottom top",
            scrub: 0.8,
          },
        },
      );

      // Revelado editorial de cada acto, una sola vez al entrar en pantalla.
      // `#inicio` queda fuera: su portada ya tiene revelado propio por CSS con
      // retardos escalonados (`--delay`) y duplicarlo pelearía con él.
      for (const id of SECCIONES) {
        if (id === "inicio") continue;
        const seccion = document.getElementById(id);
        if (!seccion) continue;
        gsap.from(
          seccion.querySelectorAll(".eyebrow, h2, h3, .tiny-label"),
          {
            autoAlpha: 0,
            y: 24,
            duration: 0.75,
            ease: "power2.out",
            stagger: 0.06,
            scrollTrigger: {
              trigger: seccion,
              start: "top 82%",
              once: true,
            },
          },
        );
      }
    };

    void arrancar();
    return () => {
      vivo = false;
      if (!moduloSt || !moduloGsap) return;
      moduloSt.ScrollTrigger.getAll().forEach((t) => t.kill());
      moduloGsap.gsap.globalTimeline.clear();
    };
  }, []);
}
