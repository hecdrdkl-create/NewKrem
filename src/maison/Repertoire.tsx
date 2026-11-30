import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import {
  BRANDS,
  CATEGORIES,
  PERFUMES,
  type CategoryId,
  type GenderId,
  type Perfume,
} from "../data/catalog";
import { PerfumeBottleSVG } from "../components/PerfumeBottleSVG";
import {
  Eyebrow,
  categoryLabel,
  genderLabel,
  two,
} from "../components/ui/primitives";
import { Icon } from "../components/ui/icons";
import {
  CatalogCampaign,
  CatalogMidBanner,
  SideCampaignRail,
} from "./CampaignMedia";
import { getEditorial, intensityLabel } from "../data/editorial";
import { OCCASIONS, SCENT_FAMILIES } from "../data/filters";
import { lqipBackground } from "../utils/imagePlaceholder";
import type { Maison } from "./store";

const COLLECTIONS = [
  {
    id: "el" as const,
    title: "Él",
    display: "Para Él",
    roman: "I",
    notes: "Maderas, frescura y carácter.",
    poem: "La quietud de un bosque al alba.",
    detail: "Cítricos secos, especias serenas y maderas de estela firme.",
    accent: "Bosque · Cítrico · Cuero",
    image: "/art/el.webp",
  },
  {
    id: "ella" as const,
    title: "Ella",
    display: "Para Ella",
    roman: "II",
    notes: "Flores, seda y delicadeza.",
    poem: "Un ramo sostenido bajo la luz.",
    detail: "Rosas empolvadas, pétalos solares y almizcles de tacto sedoso.",
    accent: "Floral · Seda · Vainilla",
    image: "/art/ella.webp",
  },
  {
    id: "unisex" as const,
    title: "Unisex",
    display: "Sin etiquetas",
    roman: "III",
    notes: "Esencias sin etiquetas.",
    poem: "El instante antes de nombrar algo.",
    detail: "Ámbar mineral, resinas cálidas y acordes que se niegan a un género.",
    accent: "Ámbar · Resina · Cristal",
    image: "/art/unisex.webp",
  },
];

/**
 * Colecciones: carrusel editorial con carteles escalonados y barra de progreso propia.
 * Permite arrastre horizontal en móvil y tabulación por teclado.
 */
export function Collections({ shop }: { shop: Maison }) {
  const railRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState(0);
  const drag = useRef({ x: 0, left: 0, active: false });

  const updateScroll = useCallback(() => {
    const el = railRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const value = max > 0 ? el.scrollLeft / max : 0;
    setProgress(value);
    const center = el.getBoundingClientRect().left + el.clientWidth / 2;
    let closest = 0;
    let distance = Infinity;
    el.querySelectorAll<HTMLElement>(".collection-ticket").forEach((node, i) => {
      const r = node.getBoundingClientRect();
      const d = Math.abs(r.left + r.width / 2 - center);
      if (d < distance) {
        distance = d;
        closest = i;
      }
    });
    setActive(closest);
  }, []);

  useEffect(() => {
    const el = railRef.current;
    if (!el) return;
    updateScroll();
    el.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", updateScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
    };
  }, [updateScroll]);

  const goTo = (index: number) => {
    const el = railRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(COLLECTIONS.length - 1, index));
    const card = el.querySelectorAll<HTMLElement>(".collection-ticket")[clamped];
    if (!card) return;
    const target =
      card.offsetLeft - (el.clientWidth - card.clientWidth) / 2;
    el.scrollTo({
      left: target,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  };

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = railRef.current;
    const track = e.currentTarget;
    if (!el || !track) return;
    const rect = track.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const max = el.scrollWidth - el.clientWidth;
    el.scrollTo({
      left: ratio * max,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  };

  return (
    <section
      className="collections-section"
      id="colecciones"
      aria-labelledby="collections-title"
    >
      <div className="page-width">
        <div className="section-heading collection-heading" data-reveal>
          <div className="collection-heading-copy">
            <Eyebrow>Acto I · El repertorio</Eyebrow>
            <h2 id="collections-title">
              Tres formas de sentir la <em>maison</em>
            </h2>
            <p className="collection-lede">
              Cada colección es un palco distinto del mismo teatro: elige la
              emoción que quieres habitar y entra en su repertorio.
            </p>
          </div>
          <button className="text-link" onClick={() => shop.browse()}>
            <span className="link-long">Ver todo el catálogo</span>
            <span className="link-short">Ver todo</span>
            <Icon name="arrow" size={16} />
          </button>
        </div>
      </div>

      <div
        className="collection-rail-wrap"
        ref={railRef}
        onScroll={updateScroll}
        onPointerDown={(e) => {
          if (e.pointerType === "mouse") return;
          drag.current = { x: e.clientX, left: railRef.current?.scrollLeft ?? 0, active: true };
        }}
        onPointerMove={(e) => {
          if (!drag.current.active || !railRef.current) return;
          railRef.current.scrollLeft = drag.current.left - (e.clientX - drag.current.x);
        }}
        onPointerUp={() => {
          drag.current.active = false;
        }}
        onPointerCancel={() => {
          drag.current.active = false;
        }}
      >
        <div className="collection-rail">
          {COLLECTIONS.map((c, i) => (
            <button
              key={c.id}
              className={`collection-ticket tone-${c.id} ${active === i ? "is-current" : ""}`}
              onClick={() => shop.browse(c.id)}
              aria-label={`Explorar colección ${c.display}`}
              aria-current={active === i ? "true" : undefined}
              style={{ "--sequence": i } as CSSProperties}
              onPointerMove={(e) => {
                if (
                  e.pointerType !== "mouse" ||
                  matchMedia("(prefers-reduced-motion: reduce)").matches
                )
                  return;
                const r = e.currentTarget.getBoundingClientRect();
                e.currentTarget.style.setProperty(
                  "--tilt",
                  `${((e.clientX - r.left) / r.width - 0.5) * 5}deg`,
                );
                e.currentTarget.style.setProperty(
                  "--tilt-y",
                  `${((e.clientY - r.top) / r.height - 0.5) * -3}deg`,
                );
              }}
              onPointerLeave={(e) => {
                e.currentTarget.style.setProperty("--tilt", "0deg");
                e.currentTarget.style.setProperty("--tilt-y", "0deg");
              }}
            >
              <span
                className="ticket-image"
                style={{ backgroundImage: `url(${c.image})` }}
              />
              <span className="ticket-wash" />
              <span className="ticket-frame" />
              <span className="ticket-content">
                <span className="ticket-legend">
                  <i />
                  Palco {c.roman} · Colección {two(i + 1)}
                </span>
                <span className="ticket-title">
                  <i>{c.id === "unisex" ? "" : "Para "}</i>
                  {c.title}
                </span>
                <span className="ticket-poem">{c.poem}</span>
                <span className="ticket-description">{c.detail}</span>
                <span className="ticket-accent tiny-label">{c.accent}</span>
                <span className="ticket-explore">
                  Abrir el palco
                  <Icon name="arrow" size={15} />
                </span>
              </span>
              <span className="ticket-stub">
                <span>ADM. {two(i + 1)} / MAISON</span>
                <b>KE</b>
              </span>
              <span className="ticket-orbit" aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>

      <div className="page-width collection-controls" aria-label="Navegación de colecciones">
        <button
          type="button"
          className="collection-nav-arrow"
          onClick={() => goTo(active - 1)}
          disabled={active === 0}
          aria-label="Colección anterior"
          title="Colección anterior"
        >
          <Icon name="prev" size={13} />
        </button>

        <div
          className="collection-progress"
          role="slider"
          aria-label="Línea de tiempo de las colecciones"
          aria-valuemin={1}
          aria-valuemax={3}
          aria-valuenow={active + 1}
          aria-valuetext={`Palco ${COLLECTIONS[active]?.roman}: ${COLLECTIONS[active]?.display}`}
          tabIndex={0}
          onPointerDown={handleTrackPointerDown}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") goTo(active - 1);
            if (e.key === "ArrowRight") goTo(active + 1);
          }}
        >
          <div className="collection-progress-ticks" aria-hidden="true">
            {Array.from({ length: 11 }, (_, idx) => (
              <span key={idx} className={idx % 5 === 0 ? "is-major" : ""} />
            ))}
          </div>
          <span
            className="collection-progress-fill"
            style={{ transform: `scaleX(${progress})` }}
            aria-hidden="true"
          />
          <span
            className="collection-progress-knob"
            style={{ left: `${progress * 100}%` }}
            aria-hidden="true"
          >
            <span className="knob-diamond-inner" />
          </span>
        </div>

        <button
          type="button"
          className="collection-nav-arrow"
          onClick={() => goTo(active + 1)}
          disabled={active === COLLECTIONS.length - 1}
          aria-label="Siguiente colección"
          title="Siguiente colección"
        >
          <Icon name="next" size={13} />
        </button>

        <div className="collection-dots" role="group" aria-label="Ir a una colección">
          {COLLECTIONS.map((c, i) => (
            <button
              key={c.id}
              aria-label={`Ver colección ${c.display}`}
              aria-pressed={active === i}
              onClick={() => goTo(i)}
            >
              <span>{c.roman}</span>
            </button>
          ))}
        </div>
        <span className="tiny-label collection-progress-label">
          {two(active + 1)} / {two(COLLECTIONS.length)}
        </span>
      </div>
    </section>
  );
}

/**
 * Las tres escenas de la galería, en las mismas posiciones del catálogo que
 * antes (0, 1 y 6). `PERFUMES` tiene 500 entradas, así que los tres índices
 * existen siempre; el flatMap solo garantiza el tipo sin cambiar el contenido.
 */
const FILMS: Perfume[] = ([0, 1, 6] as const).flatMap((i) => {
  const film = PERFUMES[i];
  return film ? [film] : [];
});
const FILM_NAMES = [
  "Maderas al alba",
  "Un jardín de seda",
  "El ámbar de la noche",
];

export function FilmGallery({ shop }: { shop: Maison }) {
  const root = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  useEffect(() => {
    let raf = 0;
    const track = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const el = root.current;
        if (!el || innerWidth < 900) return;
        const rect = el.getBoundingClientRect();
        const range =
          el.offsetHeight - (el.firstElementChild as HTMLElement).offsetHeight;
        if (rect.top > 90 || rect.bottom < 0 || range < 1) return;
        setIndex(
          Math.min(2, Math.floor((Math.max(0, 85 - rect.top) / range) * 3)),
        );
      });
    };
    window.addEventListener("scroll", track, { passive: true });
    return () => {
      window.removeEventListener("scroll", track);
      cancelAnimationFrame(raf);
    };
  }, []);
  const select = (i: number) => {
    setIndex(i);
    const el = root.current;
    if (el && innerWidth >= 900) {
      const range =
        el.offsetHeight - (el.firstElementChild as HTMLElement).offsetHeight;
      window.scrollTo({
        top:
          scrollY +
          el.getBoundingClientRect().top -
          84 +
          ((i + 0.14) / 3) * range,
        behavior: "instant",
      });
    }
  };
  const p = FILMS[index];
  // `index` se acota a 0..2 en el listener de scroll y FILMS tiene tres
  // entradas, así que esta rama es inalcanzable. Queda después de todos los
  // hooks para no alterar su orden de llamada.
  if (!p) return null;
  return (
    <section
      id="galeria"
      className="film-journey"
      ref={root}
      aria-label="Galería de escenas olfativas"
    >
      <div className="film-sticky">
        <div className="film-spread page-width">
          <div className={`film-plate tone-${p.gender}`}>
            {FILMS.map((fr, i) => (
              <img
                key={fr.id}
                src={`/art/${fr.gender}.webp`}
                alt=""
                loading="lazy"
                className={`plate-landscape ${i === index ? "active" : ""}`}
                style={lqipBackground(`/art/${fr.gender}.webp`)}
              />
            ))}
            <div className="plate-wash" />
            <div className="plate-folio">
              Galerie des essences <span>N° {two(index + 1)}</span>
            </div>
            <button
              className="plate-bottle"
              onClick={() => shop.openProduct(p)}
              aria-label={`Descubrir ${p.name}`}
            >
              <span key={p.id}>
                <PerfumeBottleSVG perfume={p} size="lg" showVapor />
              </span>
            </button>
            <span className="plate-note">{p.pyramid.top[0]}</span>
            <span className="plate-signature">Krem · Essentía</span>
          </div>
          <div className="film-copy">
            <Eyebrow>
              {shop.christmas
                ? "Entreacto de diciembre"
                : "El cuaderno olfativo"}
            </Eyebrow>
            <div key={p.id} className="changing-copy">
              <p className="film-number">
                Escena {two(index + 1)} <span>/</span> 03
              </p>
              <h2>{FILM_NAMES[index]}</h2>
              <p className="film-subtitle">{p.name}</p>
              <p className="film-description">{p.tagline}</p>
              <div className="film-notes">
                {p.accords.slice(0, 2).map((a) => (
                  <div key={a.name}>
                    <span>{a.name}</span>
                    <i>
                      <b
                        style={{ "--level": a.level / 100 } as CSSProperties}
                      />
                    </i>
                  </div>
                ))}
              </div>
              <button className="text-link" onClick={() => shop.openProduct(p)}>
                Ver la composición<span className="sr-only"> de {p.name}</span>
                <Icon name="diagonal" size={14} />
              </button>
            </div>
            <div className="film-pagination">
              <span className="tiny-label">La proyección</span>
              {FILMS.map((f, i) => (
                <button
                  key={f.id}
                  aria-label={`Ver ${FILM_NAMES[i]}`}
                  aria-pressed={i === index}
                  onClick={() => select(i)}
                >
                  {two(i + 1)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function OracleInvitation({ shop }: { shop: Maison }) {
  const [value, setValue] = useState("");
  return (
    <section id="oraculo" className="oracle-invitation">
      <div className="oracle-engraving" aria-hidden="true" />
      <div className="oracle-inner page-width" data-reveal>
        <div>
          <Eyebrow light>El consejero de la maison</Eyebrow>
          <h2>
            {shop.christmas ? "El Oráculo de los " : "Escucha a "}
            <em>{shop.christmas ? "Regalos" : "El Oráculo"}</em>
          </h2>
          <p>
            {shop.christmas
              ? "Tres preguntas para encontrar un regalo que cuente su historia."
              : "Una emoción, un recuerdo, una ocasión. Cuéntanos qué buscas."}
          </p>
        </div>
        {shop.christmas ? (
          <button
            className="button button-ivory"
            onClick={() => shop.openOracle()}
          >
            <Icon name="sparkle" size={17} />
            Comenzar los tres actos
            <Icon name="arrow" size={17} />
          </button>
        ) : (
          <form
            className="oracle-inline-form"
            onSubmit={(e) => {
              e.preventDefault();
              shop.openOracle(value);
            }}
          >
            <label htmlFor="oracle-invitation" className="tiny-label">
              Tu próxima esencia
            </label>
            <div>
              <input
                id="oracle-invitation"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="Algo fresco para el calor..."
                maxLength={180}
              />
              <button aria-label="Consultar al Oráculo">
                <Icon name="arrow" />
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}

export function ProductTile({
  p,
  shop,
  index = 0,
}: {
  p: Perfume;
  shop: Maison;
  index?: number;
}) {
  const fav = shop.favorites.includes(p.id);
  const editorial = getEditorial(p);
  return (
    <article
      className="product-tile"
      style={{ "--sequence": index } as CSSProperties}
    >
      <div className={`product-visual tone-${p.gender}`}>
        <div
          className="product-gravure"
          style={{ backgroundImage: `url(/art/${p.gender}.webp)` }}
        />
        <span className="product-code">N° {p.id.slice(-2)}</span>
        <button
          className={`favorite-button ${fav ? "is-favorite" : ""}`}
          aria-pressed={fav}
          aria-label={`${fav ? "Quitar de" : "Guardar en"} favoritos: ${p.name}`}
          onClick={() => shop.favorite(p.id)}
        >
          <Icon name="heart" size={16} filled={fav} />
        </button>
        <button
          className="product-picture-button"
          onClick={() => shop.openProduct(p)}
          aria-label={`Ver expediente de ${p.name}`}
        >
          <PerfumeBottleSVG perfume={p} size="md" />
          <span className="product-reveal">
            Descubrir la esencia
            <Icon name="diagonal" size={13} />
          </span>
        </button>
      </div>
      <div className="product-info">
        <span className="tiny-label">{p.brandName}</span>
        <h3>
          <button onClick={() => shop.openProduct(p)}>{p.name}</button>
        </h3>
        <div className="product-metadata">
          <span>
            {genderLabel[p.gender]} · {categoryLabel[p.category]}
          </span>
          <span>
            50 / 100 ml · <b>L 250</b>
          </span>
        </div>
        <div className="product-brief">
          <span className="product-family tiny-label">
            {editorial.family} · {intensityLabel[p.intensity]}
          </span>
          <p>{p.tagline}</p>
          <div className="product-mini-accords" aria-label="Acordes principales">
            {p.accords.slice(0, 2).map((a) => (
              <div key={a.name}>
                <span>
                  {a.name}
                  <small>{a.level}%</small>
                </span>
                <i>
                  <b
                    style={
                      {
                        "--level": a.level / 100,
                        "--accord": a.color,
                      } as CSSProperties
                    }
                  />
                </i>
              </div>
            ))}
          </div>
          <button
            className="product-dossier-link"
            onClick={() => shop.openProduct(p)}
            aria-label={`Leer el expediente completo de ${p.name}`}
          >
            Leer expediente
            <Icon name="arrow" size={12} />
          </button>
        </div>
      </div>
    </article>
  );
}

export function Catalog({ shop }: { shop: Maison }) {
  const [category, setCategory] = useState<CategoryId | "">("");
  const [gender, setGender] = useState<GenderId | "">("");
  const [brand, setBrand] = useState("");
  const [occasion, setOccasion] = useState("");
  const [family, setFamily] = useState("");
  const [page, setPage] = useState(0);
  const resultsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setGender(shop.catalogRequest.gender || "");
    setBrand(shop.catalogRequest.brand || "");
    setCategory(shop.catalogRequest.category || "");
    setOccasion(shop.catalogRequest.occasion || "");
    setFamily(shop.catalogRequest.family || "");
    setPage(0);
  }, [shop.catalogRequest]);
  const activeFamily = SCENT_FAMILIES.find((f) => f.id === family);
  const results = PERFUMES.filter(
    (p) =>
      (!category || p.category === category) &&
      (!gender || p.gender === gender) &&
      (!brand || p.brandId === brand) &&
      (!occasion || p.occasions.includes(occasion as Perfume["occasions"][number])) &&
      (!activeFamily || activeFamily.match(p)),
  );
  const PER_PAGE = 12;
  const shownCount = (page + 1) * PER_PAGE;
  const hasMore = results.length > shownCount;
  const slice = results.slice(0, shownCount);
  const firstHalf = slice.slice(0, 4);
  const secondHalf = slice.slice(4);

  return (
    <section
      id="vitrina"
      className="catalog-section catalog-stage-outer"
      aria-labelledby="catalog-title"
    >
      <div className="catalog-stage-grid">
        <SideCampaignRail side="left" shop={shop} />
        <div className="catalog-stage-main">
          <div className="section-heading" data-reveal>
            <div>
              <Eyebrow>Le catalogue · 500 esencias · 50 ml y 100 ml</Eyebrow>
              <h2 id="catalog-title">
                {shop.christmas ? "La vitrina de " : "La vitrina de la "}
                <em>{shop.christmas ? "diciembre" : "maison"}</em>
              </h2>
            </div>
            <button
              className="text-link"
              onClick={() => shop.setPanel("program")}
            >
              <Icon name="book" size={16} />
              Índice de casas
            </button>
          </div>
          <CatalogCampaign shop={shop} />
          <div className="catalog-controls" ref={resultsRef}>
            <div className="category-tabs" aria-label="Filtrar por categoría">
              {[{ id: "", label: "Todas" }, ...CATEGORIES].map((c) => (
                <button
                  key={c.id}
                  aria-pressed={category === c.id}
                  onClick={() => {
                    setCategory(c.id as CategoryId | "");
                    setBrand("");
                    setPage(0);
                  }}
                >
                  {c.label}
                </button>
              ))}
            </div>
            <div className="select-wrap">
              <select
                aria-label="Filtrar por colección"
                value={gender}
                onChange={(e) => {
                  setGender(e.target.value as GenderId | "");
                  setPage(0);
                }}
              >
                <option value="">Todas las colecciones</option>
                {COLLECTIONS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {genderLabel[c.id]}
                  </option>
                ))}
              </select>
              <Icon name="chevron" size={12} />
            </div>
          </div>
          <div className="catalog-status" aria-live="polite">
            <span>
              {results.length} fragancias
              {brand ? ` · ${BRANDS.find((b) => b.id === brand)?.name}` : ""}
            </span>
            {(brand || gender || category || occasion || family) && (
              <button
                onClick={() => {
                  setBrand("");
                  setGender("");
                  setCategory("");
                  setOccasion("");
                  setFamily("");
                  setPage(0);
                }}
              >
                Restablecer filtros <Icon name="close" size={12} />
              </button>
            )}
          </div>
          {(occasion || family) && (
            <div className="catalog-active-facets">
              {occasion && (
                <button
                  type="button"
                  onClick={() => {
                    setOccasion("");
                    setPage(0);
                  }}
                >
                  Ocasión: {OCCASIONS.find((o) => o.id === occasion)?.label}
                  <Icon name="close" size={11} />
                </button>
              )}
              {family && (
                <button
                  type="button"
                  onClick={() => {
                    setFamily("");
                    setPage(0);
                  }}
                >
                  Aroma: {activeFamily?.label}
                  <Icon name="close" size={11} />
                </button>
              )}
            </div>
          )}
          {results.length ? (
            <div key={`${category}-${gender}-${brand}-${occasion}-${family}`}>
              <div className="product-grid">
                {firstHalf.map((p, i) => (
                  <ProductTile p={p} shop={shop} key={p.id} index={i % 4} />
                ))}
              </div>
              {secondHalf.length > 0 && (
                <>
                  <CatalogMidBanner shop={shop} />
                  <div className="product-grid">
                    {secondHalf.map((p, i) => (
                      <ProductTile p={p} shop={shop} key={p.id} index={i % 4} />
                    ))}
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="empty-state">
              <h3>Una página por descubrir.</h3>
              <p>
                No hay esencias con esta combinación. Prueba con otra colección.
              </p>
            </div>
          )}
          <div className="pagination catalog-loadmore">
            <span className="tiny-label" aria-live="polite">
              {two(slice.length)} <i>/</i> {two(results.length)} esencias en escena
            </span>
            {hasMore && (
              <button
                className="button button-ink"
                onClick={() => setPage((p) => p + 1)}
              >
                <Icon name="plus" size={15} />
                Desplegar más esencias
                <Icon name="arrow" size={15} />
              </button>
            )}
          </div>
          <p className="transparency">
            Una interpretación de su esencia. Ilustraciones de referencia, no
            son perfumes originales.
          </p>
        </div>
        <SideCampaignRail side="right" shop={shop} />
      </div>
    </section>
  );
}

