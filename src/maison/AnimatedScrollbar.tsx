// ============================================================================
// KREM · ESSENTÍA — LE RAIL OLFACTIF (SCROLLBAR ART DÉCO ANIMADO E INTERACTIVO)
// Guía vertical dorada con marcas de capítulo, cursor diamantino y dial de retorno.
// ============================================================================

import { useEffect, useRef, useState, useCallback } from "react";
import { Icon } from "../components/ui/icons";

interface ChapterWaypoint {
  id: string;
  roman: string;
  name: string;
  subtitle: string;
}

const CHAPTERS: ChapterWaypoint[] = [
  { id: "inicio", roman: "I", name: "La Obertura", subtitle: "El Proscenio" },
  { id: "colecciones", roman: "II", name: "Colecciones", subtitle: "Tres Palcos" },
  { id: "galeria", roman: "III", name: "Cuaderno", subtitle: "Galería de Escenas" },
  { id: "oraculo", roman: "IV", name: "El Oráculo", subtitle: "Consejero de Autor" },
  { id: "vitrina", roman: "V", name: "La Vitrina", subtitle: "500 Esencias" },
  { id: "campanas", roman: "VI", name: "Campañas", subtitle: "Álbum de Atelier" },
];

/**
 * Primer acto del riel. `CHAPTERS` es una constante de seis entradas, así que
 * siempre existe; la guarda es solo para que el tipo no dependa de eso.
 */
const FIRST_CHAPTER: ChapterWaypoint = (() => {
  const [first] = CHAPTERS;
  if (!first) throw new Error("CHAPTERS no puede estar vacío");
  return first;
})();

export function AnimatedScrollbar() {
  const [progress, setProgress] = useState(0);
  const [activeChapterIndex, setActiveChapterIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isScrolling, setIsScrolling] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const scrollTimer = useRef<number>(0);

  // Calcula el porcentaje de scroll y el capítulo activo
  const handleScroll = useCallback(() => {
    const y = window.scrollY;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, y / max));
    setProgress(ratio);

    // Detección de capítulo activo
    let currentIdx = 0;
    CHAPTERS.forEach((ch, idx) => {
      const el = document.getElementById(ch.id);
      if (el) {
        const top = el.getBoundingClientRect().top;
        if (top <= window.innerHeight * 0.45) {
          currentIdx = idx;
        }
      }
    });
    setActiveChapterIndex(currentIdx);

    // Indicador de scroll activo
    setIsScrolling(true);
    window.clearTimeout(scrollTimer.current);
    scrollTimer.current = window.setTimeout(() => {
      setIsScrolling(false);
    }, 1200);
  }, []);

  useEffect(() => {
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      window.clearTimeout(scrollTimer.current);
    };
  }, [handleScroll]);

  // Fase 4: el riel ya no se arrastra. Arrastrarlo lo convertía en una segunda
  // barra de desplazamiento conviviendo con la nativa, y la regla de la casa es
  // un solo sistema: la nativa desplaza, este riel PROGRESA (marca posición,
  // acto y porcentaje) y navega por actos con pips y dial. Los checks siguen
  // encontrando aquí su cursor y su cartela, que se mueven con el progreso.

  const jumpToChapter = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      block: "start",
    });
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  };

  // `??` y `||` coinciden aquí: las entradas de CHAPTERS son objetos, siempre
  // truthy, así que el resultado es el mismo que antes.
  const currentChapter = CHAPTERS[activeChapterIndex] ?? FIRST_CHAPTER;
  const percentText = `${Math.round(progress * 100)}%`;
  const isPillVisible = isHovered || isScrolling;

  // Circunferencia para el dial circular inferior
  const dialRadius = 18;
  const dialCircumference = 2 * Math.PI * dialRadius;
  const dialOffset = dialCircumference * (1 - progress);

  return (
    <aside
      className={`olfactory-scrollbar-gauge ${isPillVisible ? "show-tooltip" : ""}`}
      aria-label="Riel de progreso y navegación por actos del teatro"
    >
      {/* Guía vertical principal: progreso y actos, nunca arrastre */}
      <div
        className="gauge-track-wrapper"
        ref={trackRef}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        role="region"
        aria-label="Riel de progreso Le Rail Olfactif"
      >
        {/* Riel grabado con pátina dorada */}
        <div className="gauge-rail-line" aria-hidden="true" />
        <div
          className="gauge-rail-fill"
          style={{ transform: `scaleY(${progress})` }}
          aria-hidden="true"
        />

        {/* Graduaciones de regla micrométrica Art Déco */}
        <div className="gauge-micrometer-ticks" aria-hidden="true">
          {Array.from({ length: 21 }, (_, i) => (
            <span
              key={i}
              className={`micro-tick ${i % 4 === 0 ? "is-major" : ""}`}
              style={{ top: `${(i / 20) * 100}%` }}
            />
          ))}
        </div>

        {/* Pips de capítulos (marcas I a VI) */}
        <div className="gauge-waypoints">
          {CHAPTERS.map((ch, idx) => {
            const waypointProgress = idx / (CHAPTERS.length - 1);
            const isPassed = progress >= waypointProgress - 0.02;
            const isCurrent = activeChapterIndex === idx;
            return (
              <button
                key={ch.id}
                type="button"
                className={`gauge-waypoint-pip ${isPassed ? "is-passed" : ""} ${isCurrent ? "is-active" : ""}`}
                style={{ top: `${waypointProgress * 100}%` }}
                onClick={(e) => {
                  e.stopPropagation();
                  jumpToChapter(ch.id);
                }}
                aria-label={`Ir al Acto ${ch.roman}: ${ch.name}`}
                title={`Acto ${ch.roman} · ${ch.name}`}
              >
                <span className="waypoint-diamond" />
                <span className="waypoint-roman">{ch.roman}</span>
              </button>
            );
          })}
        </div>

        {/* Cursor diamantino móvil ("Le Curseur d'Or") */}
        <div
          className="gauge-thumb-runner"
          style={{ top: `${progress * 100}%` }}
          aria-hidden="true"
        >
          <div className="gauge-thumb-gem">
            <span className="gem-shimmer" />
            <span className="gem-core" />
          </div>
          <span className="gauge-thumb-aura" />
        </div>

        {/* Cartela flotante / Tooltip que revela el acto y porcentaje actual */}
        <div
          className="gauge-cartouche"
          style={{ top: `${progress * 100}%` }}
          aria-hidden="true"
        >
          <span className="cartouche-frame" />
          <span className="cartouche-act">Acto {currentChapter.roman}</span>
          <span className="cartouche-name">{currentChapter.name}</span>
          <span className="cartouche-percent">{percentText}</span>
        </div>
      </div>

      {/* Botón dial circular inferior para volver al inicio */}
      <div className="gauge-dial-footer">
        <button
          type="button"
          className="gauge-top-dial"
          onClick={scrollToTop}
          aria-label="Volver arriba al proscenio"
          title={`Volver arriba (${percentText})`}
        >
          <svg className="gauge-dial-svg" viewBox="0 0 44 44" aria-hidden="true">
            <circle className="dial-svg-track" cx="22" cy="22" r={dialRadius} />
            <circle
              className="dial-svg-progress"
              cx="22"
              cy="22"
              r={dialRadius}
              strokeDasharray={dialCircumference}
              strokeDashoffset={dialOffset}
            />
          </svg>
          <span className="gauge-dial-arrow">
            <Icon name="arrow" size={14} />
          </span>
          <span className="gauge-dial-percent">{percentText}</span>
        </button>
      </div>
    </aside>
  );
}
