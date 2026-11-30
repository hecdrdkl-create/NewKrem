import { useEffect, useRef, useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import { lqipBackground } from "../utils/imagePlaceholder";
import type { Maison } from "./store";
import { Eyebrow, Wordmark, two } from "../components/ui/primitives";
import { Icon } from "../components/ui/icons";

export function changeLight(shop: Maison) {
  const switchTheme = () =>
    flushSync(() => shop.setTheme(shop.theme === "light" ? "dark" : "light"));
  if (
    document.startViewTransition &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    document.startViewTransition(switchTheme);
  else switchTheme();
}

export function Header({ shop }: { shop: Maison }) {
  const [active, setActive] = useState("inicio");
  const [scrolled, setScrolled] = useState(false);
  const bar = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLSpanElement>(null);
  const [chapter, setChapter] = useState("I");
  useEffect(() => {
    let raf = 0;
    const update = () => {
      const y = window.scrollY;
      const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      const ratio = Math.min(1, Math.max(0, y / max));
      setScrolled(y > 30);
      const parts = [
        ["inicio", "I"],
        ["colecciones", "II"],
        ["galeria", "III"],
        ["oraculo", "IV"],
        ["vitrina", "V"],
        ["campanas", "VI"],
      ] as const;
      let current = "inicio";
      let numeral = "I";
      for (const [id, roman] of parts) {
        if (
          (document.getElementById(id)?.getBoundingClientRect().top ??
            Infinity) <
          innerHeight * 0.45
        ) {
          current = id;
          numeral = roman;
        }
      }
      setActive(current);
      setChapter(numeral);
      if (bar.current) bar.current.style.transform = `scaleX(${ratio})`;
      if (marker.current) marker.current.style.left = `${ratio * 100}%`;
      raf = 0;
    };
    const scroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <header className={`main-header ${scrolled ? "is-scrolled" : ""}`}>
      <div className="header-chapter" aria-hidden="true">
        <span className="header-chapter-num">{chapter}</span>
        <span className="header-chapter-line" />
        <span className="header-chapter-name">Olfactory Journey</span>
      </div>
      <div className="header-interior">
        <a
          className="home-link"
          href="#inicio"
          aria-label="Krem Essentía, inicio"
        >
          <Wordmark />
        </a>
        <nav className="desktop-nav" aria-label="Navegación principal">
          <a className={active === "inicio" ? "active" : ""} href="#inicio">
            La Maison
          </a>
          <a
            className={active === "colecciones" ? "active" : ""}
            href="#colecciones"
          >
            Colecciones
          </a>
          <a className={active === "vitrina" ? "active" : ""} href="#vitrina">
            La vitrina
          </a>
          <button className="oracle-nav" onClick={() => shop.openOracle()}>
            <Icon name="sparkle" size={15} />
            El Oráculo
          </button>
        </nav>
        <div className="header-tools">
          <button
            className="icon-button"
            aria-label="Buscar fragancias y marcas"
            title="Buscar (Ctrl + K)"
            onClick={() => shop.setPanel("search")}
          >
            <Icon name="search" />
          </button>
          <button
            className="icon-button theme-button"
            aria-label={
              shop.theme === "light"
                ? "Activar la boutique nocturna"
                : "Activar el tema claro"
            }
            onClick={() => changeLight(shop)}
          >
            <Icon name={shop.theme === "light" ? "sun" : "moon"} />
          </button>
          <i className="header-separator" aria-hidden="true" />
          <button
            className="bag-button"
            aria-label={`Abrir bolsa, ${shop.count} artículos`}
            onClick={() => shop.openCart()}
          >
            <Icon name="bag" />
            <span className="bag-count">{shop.count}</span>
          </button>
          <button
            className="icon-button mobile-menu-button"
            onClick={() => shop.setPanel("menu")}
            aria-label="Abrir menú"
          >
            <Icon name="menu" />
          </button>
        </div>
      </div>
      <div
        ref={bar}
        className="journey-progress"
        role="presentation"
        title="Olfactory Journey"
      >
        <span ref={marker} className="journey-marker" />
      </div>
      <span className="journey-progress-glow" aria-hidden="true" />
    </header>
  );
}

const SCENES = [
  {
    art: "atelier",
    name: "La obertura",
    roman: "I",
    line: "El arte de encontrar tu esencia.",
    description:
      "Fragancias de inspiración que transforman lo cotidiano en un ritual extraordinario.",
  },
  {
    art: "floraison",
    name: "El jardín de seda",
    roman: "II",
    line: "La memoria de una flor.",
    description:
      "Rosas, peonías y almizcles suaves. Una interpretación íntima de la elegancia floral.",
  },
  {
    art: "nocturne",
    name: "El nocturno",
    roman: "III",
    line: "El misterio permanece.",
    description:
      "Ámbar, especias y maderas nobles se encuentran en el último acto de la noche.",
  },
];

function Dust({ snow }: { snow: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !canvas.current
    )
      return;
    const el = canvas.current;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    const points = Array.from({ length: snow ? 26 : 14 }, (_, i) => ({
      x: (i * 0.61803) % 1,
      y: (i * 0.2817) % 1,
      r: 0.6 + (i % 4) * 0.3,
    }));
    let raf = 0;
    let last = 0;
    let elapsed = 0;
    const resize = new ResizeObserver(() => {
      el.width = el.clientWidth;
      el.height = el.clientHeight;
    });
    resize.observe(el);
    const draw = (now: number) => {
      elapsed += Math.min(now - last, 50);
      last = now;
      ctx.clearRect(0, 0, el.width, el.height);
      points.forEach((p, i) => {
        const y =
          (((p.y + (snow ? 1 : -1) * elapsed * 0.000012 * p.r) % 1) + 1) % 1;
        ctx.beginPath();
        ctx.arc(
          p.x * el.width + Math.sin(elapsed * 0.0002 + i) * 16,
          y * el.height,
          p.r,
          0,
          Math.PI * 2,
        );
        ctx.fillStyle = snow ? "rgba(255,255,255,.7)" : "rgba(173,133,58,.36)";
        ctx.fill();
      });
      raf = requestAnimationFrame(draw);
    };
    const visible = new IntersectionObserver((entries) => {
      const e = entries[0];
      cancelAnimationFrame(raf);
      if (e?.isIntersecting) {
        last = performance.now();
        raf = requestAnimationFrame(draw);
      }
    });
    visible.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      visible.disconnect();
      resize.disconnect();
    };
  }, [snow]);
  return <canvas className="scene-dust" aria-hidden="true" ref={canvas} />;
}

export function Hero({ shop }: { shop: Maison }) {
  const [scene, setScene] = useState(0);
  const [playing, setPlaying] = useState(false);
  const root = useRef<HTMLElement>(null);
  const touch = useRef({ x: 0, y: 0 });
  const [transition, setTransition] = useState(0);
  const current = SCENES[scene];
  const night = shop.theme === "dark" || scene === 2;
  const step = (n: number) => {
    setScene(n);
    setTransition((v) => v + 1);
  };
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      if (
        !document.hidden &&
        (root.current?.getBoundingClientRect().bottom ?? 0) > 0
      ) {
        setScene((s) => (s + 1) % 3);
        setTransition((v) => v + 1);
      }
    }, 9000);
    return () => clearInterval(timer);
  }, [playing]);
  useEffect(() => {
    const el = root.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const onScroll = () => {
      if (!raf)
        raf = requestAnimationFrame(() => {
          el.style.setProperty("--drift", `${Math.min(38, scrollY * 0.075)}px`);
          raf = 0;
        });
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse") {
        el.style.setProperty("--px", `${(e.clientX / innerWidth - 0.5) * 6}px`);
        el.style.setProperty(
          "--py",
          `${(e.clientY / innerHeight - 0.5) * 4}px`,
        );
      }
    };
    el.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  // `scene` se acota a 0..2 con `% 3` y SCENES tiene tres entradas, así que la
  // rama es inalcanzable. Va después de todos los hooks para no alterar su orden.
  if (!current) return null;
  return (
    <>
      <section
        ref={root}
        id="inicio"
        className={`hero-scene ${night ? "night-scene" : ""} ${shop.christmas ? "winter-scene" : ""}`}
        aria-label="La Maison, teatro de perfumería"
        onTouchStart={(e) => {
          const t = e.touches[0];
          // Un touchstart siempre trae al menos un punto; la guarda es de tipos.
          if (!t) return;
          touch.current = { x: t.clientX, y: t.clientY };
        }}
        onTouchEnd={(e) => {
          const t = e.changedTouches[0];
          if (!t) return;
          const delta = touch.current.x - t.clientX;
          if (
            Math.abs(delta) > 80 &&
            Math.abs(delta) >
              Math.abs(touch.current.y - t.clientY) * 1.5
          ) {
            setPlaying(false);
            step((scene + (delta > 0 ? 1 : 2)) % 3);
          }
        }}
      >
        <div className="scene-plane" aria-hidden="true">
          {SCENES.map((s, i) => {
            const art = shop.theme === "dark" && i === 0 ? "nocturne" : s.art;
            return (
              <picture
                key={s.art}
                className={`scene-picture ${scene === i ? "on-stage" : ""}`}
              >
                {/* Orden deliberado: móvil antes que escritorio (los `media`
                    se evalúan de arriba abajo) y AVIF antes que WebP (los
                    `type` que el navegador no decodifica se descartan solos).
                    El WebP de escritorio no lleva <source>: ya está en el
                    srcSet del <img>, que actúa como reserva universal. */}
                <source
                  media="(max-width: 700px)"
                  type="image/avif"
                  srcSet={`/art/${art}-mobile.avif`}
                />
                <source
                  media="(max-width: 700px)"
                  srcSet={`/art/${art}-mobile.webp`}
                />
                <source type="image/avif" srcSet={`/art/${art}.avif`} />
                <img
                  src={`/art/${art}.webp`}
                  alt=""
                  fetchPriority={i === 0 ? "high" : "low"}
                  loading={i === 0 ? "eager" : "lazy"}
                  draggable="false"
                  style={lqipBackground(`/art/${art}.webp`)}
                />
              </picture>
            );
          })}
        </div>
        <div className="hero-scrim" />
        <Dust snow={shop.christmas} />
        <div className="hero-interior page-width">
          <div key={transition} className="hero-copy" aria-live="polite">
            <div className="reveal-line">
              <div
                className="reveal-content"
                style={{ "--delay": "30ms" } as CSSProperties}
              >
                <Eyebrow>
                  {shop.christmas ? "Édition de Noël" : "Perfumería exclusiva"}
                  <span className="label-dot">·</span>Honduras
                </Eyebrow>
              </div>
            </div>
            <h1 className="hero-wordmark">
              <span className="reveal-line">
                <span
                  className="reveal-content"
                  style={{ "--delay": "100ms" } as CSSProperties}
                >
                  Krem <b>·</b> <em>Essentía</em>
                </span>
              </span>
            </h1>
            <p className="hero-poem reveal-line">
              <span
                className="reveal-content"
                style={{ "--delay": "185ms" } as CSSProperties}
              >
                {shop.christmas && scene === 0
                  ? "Esta Navidad, regala una escena."
                  : current.line}
              </span>
            </p>
            <div className="hero-details">
              <p>
                {shop.christmas && scene === 0
                  ? "Fragancias de inspiración para regalar historias que permanecen en la piel."
                  : current.description}
              </p>
              <div className="hero-actions">
                <button
                  className="button button-ink"
                  onClick={() =>
                    shop.browse(
                      scene === 1 ? "ella" : scene === 2 ? "unisex" : undefined,
                    )
                  }
                >
                  {scene === 0
                    ? "Explorar la colección"
                    : "Descubrir la escena"}
                  <Icon name="arrow" size={17} />
                </button>
                <button
                  className="oracle-link"
                  onClick={() => shop.openOracle()}
                >
                  <Icon name="sparkle" size={17} />
                  El Oráculo
                  <Icon name="diagonal" size={12} />
                </button>
              </div>
            </div>
          </div>
          <div className="hero-controls">
            <div className="scene-pagination">
              <span className="current-number">{two(scene + 1)}</span>
              <span className="scene-ticks">
                {SCENES.map((s, i) => (
                  <button
                    key={i}
                    title={s.name}
                    aria-label={`Ver escena ${i + 1}: ${s.name}`}
                    aria-pressed={scene === i}
                    onClick={() => {
                      setPlaying(false);
                      step(i);
                    }}
                    className={i === scene ? "selected" : ""}
                  />
                ))}
              </span>
              <span>03</span>
            </div>
            <span className="scene-caption">{current.name}</span>
            <div className="film-buttons">
              <button
                aria-label="Escena anterior"
                onClick={() => {
                  setPlaying(false);
                  step((scene + 2) % 3);
                }}
              >
                <Icon name="prev" size={12} />
              </button>
              <button
                aria-label={
                  playing ? "Pausar proyección" : "Reproducir las escenas"
                }
                aria-pressed={playing}
                onClick={() => setPlaying((p) => !p)}
              >
                <Icon name={playing ? "pause" : "play"} size={10} />
              </button>
              <button
                aria-label="Escena siguiente"
                onClick={() => {
                  setPlaying(false);
                  step((scene + 1) % 3);
                }}
              >
                <Icon name="next" size={12} />
              </button>
            </div>
          </div>
        </div>
        <div className="scene-corner" aria-hidden="true">
          <i />
          Fig. {String.fromCharCode(73).repeat(scene + 1)}
          <i />
        </div>
        {transition > 0 && (
          <div
            className="scene-shutters"
            key={`shutter-${transition}`}
            aria-hidden="true"
          >
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <i key={i} style={{ animationDelay: `${i * 32}ms` }} />
            ))}
          </div>
        )}
      </section>
      <ScentRibbon />
    </>
  );
}

function ScentRibbon() {
  const words = [
    "Une maison de parfum",
    "Una interpretación de su esencia",
    "Hecho en Honduras",
    "Tu esencia, tus reglas",
  ];
  return (
    <div
      role="region"
      className="scent-ribbon"
      aria-label="Una interpretación de su esencia. Hecho en Honduras."
    >
      <div className="ribbon-track" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <div className="ribbon-group" key={i}>
            {words.map((w) => (
              <span key={w}>
                {w}
                <i />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
