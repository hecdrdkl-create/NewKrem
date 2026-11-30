// ============================================================================
// KREM · ESSENTÍA — EL GABINETE DE LAS 500 ESENCIAS
// Recorrido horizontal monumental controlado por scroll vertical. Los 500
// medallones se iluminan de forma forzada al scroll (efecto de "escaneo"),
// cada armario tiene un marcador de progreso, un "500" fantasma hace parallax
// y hay accesos directos para saltar a cada armario.
// ============================================================================

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { PERFUMES, type CategoryId, type Perfume } from "../data/catalog";
import type { Maison } from "./store";
import { KineticHeading, RollingNumber } from "./Motion";
import { Eyebrow, two } from "../components/ui/primitives";
import { Icon } from "../components/ui/icons";

const CABINETS: Array<{
  id: CategoryId;
  roman: string;
  title: string;
  subtitle: string;
}> = [
  { id: "disenador", roman: "I", title: "Alta Costura", subtitle: "Clásicos de la perfumería europea" },
  { id: "arabe", roman: "II", title: "Oriente", subtitle: "Resinas, especias y estelas cálidas" },
  { id: "nicho", roman: "III", title: "Autor", subtitle: "Composiciones sin concesiones" },
  { id: "celebridad", roman: "IV", title: "Íconos", subtitle: "Firmas contemporáneas del pop" },
];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Medallón ligero: disco de elixir + código + nombre + casa + acorde. */
function Medallion({
  p,
  index,
  onOpen,
}: {
  p: Perfume;
  index: number;
  onOpen: (p: Perfume) => void;
}) {
  return (
    <button
      type="button"
      className="cabinet-medallion"
      onClick={() => onOpen(p)}
      data-cursor="view"
      aria-label={`Abrir expediente de ${p.name}, ${p.brandName}`}
      style={
        {
          "--med-index": index,
          "--elixir-a": p.elixir.primary,
          "--elixir-b": p.elixir.secondary,
          "--elixir-glow": p.elixir.glow,
          "--med-wave": `${Math.sin(index * 0.42) * 18}px`,
          "--live-delay": `${(index % 6) * 42}ms`,
        } as CSSProperties
      }
    >
      <span className="medallion-halo" aria-hidden="true" />
      <span className="medallion-disc" aria-hidden="true">
        <i className="medallion-glass" />
        <i className="medallion-core" />
      </span>
      <span className="medallion-code">{p.code}</span>
      <span className="medallion-name">{p.name}</span>
      <span className="medallion-brand">{p.brandName}</span>
      <span className="medallion-accord">{p.accords[0]?.name}</span>
    </button>
  );
}

export function Cabinet({ shop }: { shop: Maison }) {
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const panelLabelRef = useRef<HTMLSpanElement>(null);

  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(1);
  const [activePanel, setActivePanel] = useState(0);

  const cabinets = useMemo(
    () =>
      CABINETS.map((c) => ({
        ...c,
        items: PERFUMES.filter((p) => p.category === c.id),
      })),
    [],
  );

  // Refs para el "escaneo" forzado al scroll
  const medallionsRef = useRef<HTMLElement[]>([]);
  const medallionLeftsRef = useRef<number[]>([]);
  const markersRef = useRef<HTMLElement[]>([]);
  const panelLeftsRef = useRef<number[]>([]);
  const liveRangeRef = useRef({ start: -1, end: -1 });
  const distanceRef = useRef(0);

  useEffect(() => {
    const section = sectionRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!section || !viewport || !track) return;

    const mqMobile = matchMedia("(max-width: 900px)");
    const mqReduced = matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;

    const isPinned = () => !mqMobile.matches && !mqReduced.matches;

    // Acumula offsetLeft hasta el track (robusto ante la cadena de offsetParent)
    const leftInTrack = (el: HTMLElement) => {
      let x = 0;
      let n: HTMLElement | null = el;
      while (n && n !== track) {
        x += n.offsetLeft;
        n = n.offsetParent as HTMLElement | null;
      }
      return x;
    };

    const measure = () => {
      medallionsRef.current = Array.from(
        track.querySelectorAll<HTMLElement>(".cabinet-medallion"),
      );
      medallionLeftsRef.current = medallionsRef.current.map(leftInTrack);
      markersRef.current = Array.from(
        track.querySelectorAll<HTMLElement>(".cabinet-divider-marker"),
      );
      panelLeftsRef.current = Array.from(
        track.querySelectorAll<HTMLElement>(".cabinet-panel"),
      ).map(leftInTrack);

      const distance = Math.max(1, track.scrollWidth - viewport.clientWidth);
      distanceRef.current = distance;

      if (isPinned()) {
        // Altura del bloque: el scrub se acota entre 2 y 6 pantallas.
        const scrub = Math.max(
          innerHeight * 2,
          Math.min(distance * 0.5, innerHeight * 6),
        );
        section.style.setProperty(
          "--cabinet-scroll",
          `${innerHeight + scrub}px`,
        );
      }

      if (mqReduced.matches) {
        medallionsRef.current.forEach((el) => el.classList.add("is-live"));
      }
    };

    const setRange = (start: number, end: number) => {
      const prev = liveRangeRef.current;
      const els = medallionsRef.current;
      // Apaga los que salieron del rango
      for (let i = prev.start; i <= prev.end; i++) {
        if (i >= 0 && i < els.length && (i < start || i > end)) {
          els[i]?.classList.remove("is-live");
        }
      }
      // Enciende los que entraron
      for (let i = start; i <= end; i++) {
        if (i >= 0 && i < els.length) els[i]?.classList.add("is-live");
      }
      liveRangeRef.current = { start, end };
    };

    // Búsqueda binaria del primer índice con left >= x
    const lowerBound = (x: number) => {
      const arr = medallionLeftsRef.current;
      let lo = 0;
      let hi = arr.length;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        const midValue = arr[mid];
        // `mid` siempre cae dentro de `arr` porque `hi` arranca en arr.length.
        if (midValue === undefined) break;
        if (midValue < x) lo = mid + 1;
        else hi = mid;
      }
      return lo;
    };

    const update = () => {
      raf = 0;
      const pinned = isPinned();
      const distance = distanceRef.current;
      let ws: number;
      let ratio: number;

      if (pinned) {
        const rect = section.getBoundingClientRect();
        const total = Math.max(1, section.offsetHeight - innerHeight);
        ratio = clamp01(-rect.top / total);
        ws = ratio * distance;
        track.style.transform = `translate3d(${-ws}px, 0, 0)`;
      } else {
        ws = viewport.scrollLeft;
        ratio = distance > 0 ? clamp01(ws / distance) : 0;
      }

      setProgress(ratio);
      setVisible(
        Math.min(PERFUMES.length, Math.round(ratio * PERFUMES.length) + 1),
      );

      // Rango visible de medallones (con margen para anticipar la entrada)
      if (!mqReduced.matches) {
        const we = ws + viewport.clientWidth;
        const start = lowerBound(ws - 180);
        const end = Math.min(
          medallionsRef.current.length - 1,
          lowerBound(we + 180),
        );
        setRange(start, end);
      }

      // Marcadores de progreso de cada armario
      markersRef.current.forEach((m) => {
        m.style.top = `${ratio * 100}%`;
      });

      // Parallax del "500" fantasma
      if (ghostRef.current) {
        ghostRef.current.style.transform = `translate3d(${(ratio - 0.5) * -70}px, ${(ratio - 0.5) * -150}px, 0) scale(${0.92 + ratio * 0.16})`;
      }

      // Armario activo según el centro de la ventana visible
      const center = ws + viewport.clientWidth / 2;
      const panelLefts = panelLeftsRef.current;
      let idx = 0;
      for (let i = 0; i < panelLefts.length; i++) {
        const left = panelLefts[i];
        if (left !== undefined && left <= center) idx = i;
      }
      setActivePanel(idx);
    };

    const request = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    const onViewportScroll = () => {
      if (!isPinned()) request();
    };

    measure();
    update();

    const ro = new ResizeObserver(() => {
      measure();
      request();
    });
    ro.observe(viewport);
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", () => {
      measure();
      request();
    }, { passive: true });
    viewport.addEventListener("scroll", onViewportScroll, { passive: true });
    mqMobile.addEventListener?.("change", () => {
      measure();
      request();
    });

    return () => {
      window.removeEventListener("scroll", request);
      viewport.removeEventListener("scroll", onViewportScroll);
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  // Salta a un armario concreto (scroll vertical en escritorio, horizontal en móvil)
  const jumpTo = (i: number) => {
    const section = sectionRef.current;
    const viewport = viewportRef.current;
    if (!section || !viewport) return;
    const left = panelLeftsRef.current[i] ?? 0;
    const target = Math.max(0, left - viewport.clientWidth * 0.12);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (matchMedia("(max-width: 900px)").matches || reduced) {
      viewport.scrollTo({ left: target, behavior: reduced ? "instant" : "smooth" });
    } else {
      const distance = distanceRef.current;
      const ratio = distance > 0 ? target / distance : 0;
      const total = Math.max(1, section.offsetHeight - innerHeight);
      const top = section.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top + ratio * total, behavior: "smooth" });
    }
  };

  const current = cabinets[activePanel];

  return (
    <section
      id="gabinete"
      ref={sectionRef}
      className="cabinet-section"
      style={{ "--cabinet-scroll": "320vh" } as CSSProperties}
      aria-labelledby="cabinet-title"
    >
      <div className="cabinet-sticky">
        {/* Cabecera */}
        <div className="cabinet-head page-width">
          <span ref={ghostRef} className="cabinet-ghost" aria-hidden="true">
            500
          </span>
          <div className="cabinet-head-copy">
            <Eyebrow>Le Cabinet des 500 Essences</Eyebrow>
            <KineticHeading
              text="Quinientas formas de decir tu nombre"
              as="h2"
              className="cabinet-title"
            />
          </div>
          <div className="cabinet-readout">
            <span className="tiny-label">Recorrido del armario</span>
            <p className="cabinet-counter">
              <RollingNumber value={visible} />
              <i>/</i>
              <b>{PERFUMES.length}</b>
            </p>
            <div className="cabinet-bar" aria-hidden="true">
              <span style={{ transform: `scaleX(${progress})` }} />
            </div>
            <span className="cabinet-current" ref={panelLabelRef}>
              Armario {current?.roman} · {current?.title}
            </span>
            <div className="cabinet-jump" role="group" aria-label="Ir a un armario">
              {cabinets.map((c, i) => (
                <button
                  key={c.id}
                  type="button"
                  className={i === activePanel ? "is-active" : ""}
                  onClick={() => jumpTo(i)}
                  aria-label={`Ir al armario ${c.roman}: ${c.title}`}
                  aria-pressed={i === activePanel}
                >
                  {c.roman}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Armario horizontal */}
        <div className="cabinet-viewport" ref={viewportRef}>
          <div className="cabinet-track" ref={trackRef}>
            {cabinets.map((cab) => (
              <div className="cabinet-panel" key={cab.id}>
                <div className="cabinet-divider">
                  <span className="cabinet-divider-marker" aria-hidden="true" />
                  <span className="cabinet-roman">{cab.roman}</span>
                  <span className="cabinet-divider-line" />
                  <span className="cabinet-divider-name">{cab.title}</span>
                  <span className="cabinet-divider-sub">{cab.subtitle}</span>
                  <span className="cabinet-divider-count">
                    {two(cab.items.length)} esencias
                  </span>
                </div>
                <div className="cabinet-grid">
                  {cab.items.map((p, i) => (
                    <Medallion
                      key={p.id}
                      p={p}
                      index={i}
                      onOpen={(perfume) => shop.openProduct(perfume)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Pie */}
        <div className="cabinet-foot page-width">
          <span className="tiny-label">
            Desplaza para recorrer · Pulsa cualquier medallón para abrir su expediente
          </span>
          <button
            type="button"
            className="text-link"
            onClick={() => shop.browse()}
          >
            Ver la vitrina completa
            <Icon name="arrow" size={15} />
          </button>
        </div>
      </div>
    </section>
  );
}
