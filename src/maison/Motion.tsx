// ============================================================================
// KREM · ESSENTÍA — SISTEMA DE MOVIMIENTO CINEMATOGRÁFICO
// Cursor de atelier, tipografía cinética, imán de botones y cortinilla de escena.
// Todo anima transform/opacity para mantener 60 fps.
// ============================================================================

import React from "react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

const prefersReduced = () =>
  typeof window !== "undefined" &&
  matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------------------------------------------------------------------------
// 1. CURSOR DE ATELIER — anillo dorado + punto diamantino con imán
// ---------------------------------------------------------------------------

export function CursorAtelier() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState<"idle" | "link" | "drag" | "view">("idle");

  useEffect(() => {
    if (
      !matchMedia("(pointer: fine)").matches ||
      prefersReduced()
    )
      return;

    setReady(true);
    document.body.classList.add("atelier-cursor-active");
    let mx = -200;
    let my = -200;
    let rx = -200;
    let ry = -200;
    let raf = 0;

    const move = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      const el = (e.target as HTMLElement | null)?.closest?.(
        "a,button,[role='slider'],input,select,textarea,[data-cursor]",
      ) as HTMLElement | null;
      const cursorMode = (el?.dataset.cursor as typeof mode) || (el ? "link" : "idle");
      setMode(cursorMode);
    };

    const tick = () => {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      if (dot.current)
        dot.current.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      if (ring.current)
        ring.current.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", move, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      document.body.classList.remove("atelier-cursor-active");
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
    };
  }, []);

  if (!ready) return null;

  return (
    <>
      <div
        ref={ring}
        aria-hidden="true"
        className={`atelier-cursor-ring is-${mode}`}
      >
        <span className="cursor-ring-face">
          <i />
        </span>
      </div>
      <div
        ref={dot}
        aria-hidden="true"
        className={`atelier-cursor-dot is-${mode}`}
      />
    </>
  );
}

// ---------------------------------------------------------------------------
// 2. TIPORGRAFÍA CINÉTICA — revelado palabra por palabra con máscara
// ---------------------------------------------------------------------------

export function KineticHeading({
  text,
  as: Tag = "h2",
  className = "",
  delay = 0,
  split = "word",
}: {
  text: string;
  as?: React.ElementType;
  className?: string;
  delay?: number;
  split?: "word" | "char";
}) {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReduced()) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const units = split === "char" ? Array.from(text) : text.split(" ");

  return (
    <Tag
      ref={ref as React.Ref<never>}
      className={`kinetic-heading ${shown ? "is-revealed" : ""} ${className}`}
      aria-label={text}
    >
      <span className="kinetic-sr">{text}</span>
      <span className="kinetic-words" aria-hidden="true">
        {units.map((u, i) => (
          <span className="kinetic-mask" key={`${u}-${i}`}>
            <span
              className="kinetic-word"
              style={
                {
                  "--kinetic-delay": `${delay + i * (split === "char" ? 22 : 58)}ms`,
                } as CSSProperties
              }
            >
              {u === " " ? "\u00A0" : u}
              {split === "word" && i < units.length - 1 ? "\u00A0" : ""}
            </span>
          </span>
        ))}
      </span>
    </Tag>
  );
}

// ---------------------------------------------------------------------------
// 3. IMÁN DE BOTONES — atracción magnética sutil hacia el puntero
// ---------------------------------------------------------------------------

export function Magnetic({
  children,
  strength = 0.28,
  className = "",
  as: Tag = "div",
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
  as?: React.ElementType;
}) {
  const ref = useRef<HTMLElement>(null);

  const handleMove = useCallback(
    (e: React.PointerEvent) => {
      const el = ref.current;
      if (!el || prefersReduced() || e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width / 2)) * strength;
      const y = (e.clientY - (r.top + r.height / 2)) * strength;
      el.style.setProperty("--mag-x", `${x}px`);
      el.style.setProperty("--mag-y", `${y}px`);
    },
    [strength],
  );

  const handleLeave = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--mag-x", "0px");
    el.style.setProperty("--mag-y", "0px");
  }, []);

  return (
    <Tag
      ref={ref as React.Ref<never>}
      className={`magnetic-wrap ${className}`}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      {children}
    </Tag>
  );
}

// ---------------------------------------------------------------------------
// 4. BANDA CINÉTICA — marquesina de gran formato que reacciona al scroll
// ---------------------------------------------------------------------------

export function KineticBand({
  items,
  tone = "ink",
  size = "lg",
}: {
  items: string[];
  tone?: "ink" | "gold" | "paper";
  size?: "lg" | "md";
}) {
  const track = useRef<HTMLDivElement>(null);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = track.current;
    const box = wrap.current;
    if (!el || !box || prefersReduced()) return;

    let offset = 0;
    let velocity = 0;
    let lastScroll = window.scrollY;
    let raf = 0;

    const onScroll = () => {
      const now = window.scrollY;
      velocity += (now - lastScroll) * 0.55;
      lastScroll = now;
    };

    const tick = () => {
      velocity *= 0.92;
      offset -= 0.55 + Math.min(3.4, Math.abs(velocity) * 0.12);
      const half = el.scrollWidth / 2;
      if (half > 0 && -offset > half) offset += half;
      el.style.transform = `translate3d(${offset}px, 0, 0)`;
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const loop = [...items, ...items, ...items];

  return (
    <div
      ref={wrap}
      className={`kinetic-band tone-${tone} size-${size}`}
      aria-hidden="true"
    >
      <div ref={track} className="kinetic-band-track">
        {loop.map((item, i) => (
          <span className="kinetic-band-item" key={`${item}-${i}`}>
            {item}
            <i className="kinetic-band-gem" />
          </span>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 5. CORTINILLA DE ESCENA — transición dorada al cambiar de panel
// ---------------------------------------------------------------------------

export function SceneVeil({ trigger }: { trigger: string }) {
  const [pulse, setPulse] = useState(0);

  useEffect(() => {
    if (prefersReduced()) return;
    setPulse((p) => p + 1);
  }, [trigger]);

  if (pulse === 0) return null;

  return (
    <div
      key={pulse}
      className="scene-veil"
      aria-hidden="true"
      onAnimationEnd={() => setPulse(0)}
    >
      <span className="scene-veil-panel" />
      <span className="scene-veil-panel" />
      <span className="scene-veil-gem" />
    </div>
  );
}

// ---------------------------------------------------------------------------
// 6. SELLO DE LUZ — barrido dorado para titulares y placas
// ---------------------------------------------------------------------------

export function GoldSheen({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`gold-sheen ${className}`}>{children}</div>;
}

// ---------------------------------------------------------------------------
// 7. CONTADOR ANIMADO — cifras que se enrollan al entrar en escena
// ---------------------------------------------------------------------------

export function RollingNumber({
  value,
  duration = 1100,
  className = "",
}: {
  value: number;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(0);
  const started = useRef(false);
  const current = useRef(0);
  const raf = useRef(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const animateTo = (target: number, ms: number) => {
      cancelAnimationFrame(raf.current);
      const from = current.current;
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / Math.max(1, ms));
        const eased = 1 - Math.pow(1 - t, 3);
        const v = Math.round(from + (target - from) * eased);
        current.current = v;
        setDisplay(v);
        if (t < 1) raf.current = requestAnimationFrame(step);
      };
      raf.current = requestAnimationFrame(step);
    };

    if (prefersReduced()) {
      current.current = value;
      setDisplay(value);
      return;
    }

    // Primera entrada en escena: se enrolla desde cero.
    // Cambios posteriores: enrole suave desde el valor actual, sin reiniciar.
    if (!started.current) {
      const io = new IntersectionObserver(
        (entries) => {
          if (!entries[0]?.isIntersecting) return;
          io.disconnect();
          started.current = true;
          animateTo(value, duration);
        },
        { threshold: 0.25 },
      );
      io.observe(el);
      return () => {
        io.disconnect();
        cancelAnimationFrame(raf.current);
      };
    }

    if (Math.abs(value - current.current) >= 1) {
      animateTo(value, 380);
    }
    return () => cancelAnimationFrame(raf.current);
  }, [value, duration]);

  return (
    <span ref={ref} className={`rolling-number ${className}`}>
      {display}
    </span>
  );
}
