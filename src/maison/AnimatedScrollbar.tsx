// ============================================================================
// KREM · ESSENTÍA — LE RAIL OLFACTIF (SCROLLBAR ART DÉCO ANIMADO E INTERACTIVO)
// Guía vertical dorada con marcas de capítulo, cursor diamantino y dial de retorno.
// ============================================================================

import { useEffect, useRef, useState, useCallback } from "react";
import { Icon } from "./UI";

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
  { id: "vitrina", roman: "V", name: "La Vitrina", subtitle: "24 Esencias" },
  { id: "campanas", roman: "VI", name: "Campañas", subtitle: "Álbum de Atelier" },
];

export function AnimatedScrollbar() {
  const [progress, setProgress] = useState(0);
  const [activeChapterIndex, setActiveChapterIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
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

  // Arrastre interactivo de la barra vertical
  const scrubToRatio = useCallback((ratio: number) => {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const targetY = Math.max(0, Math.min(max, ratio * max));
    window.scrollTo({
      top: targetY,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "auto",
    });
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!trackRef.current) return;
    setIsDragging(true);
    const rect = trackRef.current.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    scrubToRatio(ratio);

    const onPointerMove = (moveEvent: PointerEvent) => {
      const r = trackRef.current?.getBoundingClientRect();
      if (!r) return;
      const nextRatio = Math.max(0, Math.min(1, (moveEvent.clientY - r.top) / r.height));
      scrubToRatio(nextRatio);
    };

    const onPointerUp = () => {
      setIsDragging(false);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
  };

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

  const currentChapter = CHAPTERS[activeChapterIndex] || CHAPTERS[0];
  const percentText = `${Math.round(progress * 100)}%`;
  const isPillVisible = isHovered || isDragging || isScrolling;

  // Circunferencia para el dial circular inferior
  const dialRadius = 18;
  const dialCircumference = 2 * Math.PI * dialRadius;
  const dialOffset = dialCircumference * (1 - progress);

  return (
    <aside
      className={`olfactory-scrollbar-gauge ${isDragging ? "is-dragging" : ""} ${isPillVisible ? "show-tooltip" : ""}`}
      aria-label="Navegador y barra de desplazamiento del teatro"
    >
      {/* Guía vertical principal */}
      <div
        className="gauge-track-wrapper"
        ref={trackRef}
        onPointerDown={handlePointerDown}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        role="region"
        aria-label="Calibre de navegación Le Rail Olfactif"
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
