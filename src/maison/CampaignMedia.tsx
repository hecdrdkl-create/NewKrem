// ============================================================================
// KREM · ESSENTÍA — SISTEMA DE IMAGEN PUBLICITARIA RESPONSIVE
// Distribuido por todo el programa: arriba, costados, intermedio y álbum final.
// ============================================================================

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import {
  AD_PLACEMENTS,
  CAMPAIGNS,
  campaignFallback,
  campaignSrcSet,
  campaignSrcSetAvif,
  pickCampaignVariant,
  type AdPlacement,
  type CampaignKey,
  type CampaignVariantName,
} from "../data/campaigns";
import { lqipBackground } from "../utils/imagePlaceholder";
import type { Maison } from "./store";
import { Eyebrow } from "../components/ui/primitives";
import { Icon } from "../components/ui/icons";

interface CampaignImageProps {
  campaign: CampaignKey;
  variant?: CampaignVariantName;
  /** Recorte alternativo para pantallas estrechas. `null` desactiva el art-direction. */
  mobileVariant?: CampaignVariantName | null | undefined;
  sizes?: string;
  mobileSizes?: string;
  className?: string;
  children?: ReactNode;
  alt?: string;
  priority?: boolean;
  parallax?: boolean;
  reveal?: boolean;
  credit?: boolean;
  decorative?: boolean;
}

/** Ejecuta la acción editorial asociada a un emplazamiento publicitario. */
function runPlacementAction(action: AdPlacement["action"], shop: Maison) {
  switch (action) {
    case "oracle":
      shop.openOracle();
      break;
    case "el":
      shop.browse("el");
      break;
    case "ella":
      shop.browse("ella");
      break;
    case "unisex":
      shop.browse("unisex");
      break;
    case "brand-lattafa":
      shop.browse(undefined, "lattafa");
      break;
    case "brand-dior":
      shop.browse(undefined, "dior");
      break;
    case "brand-mfk":
      shop.browse(undefined, "mfk");
      break;
    default:
      shop.browse();
      break;
  }
}

/** Parallax medido sólo cuando la imagen está cerca del viewport. */
function useCampaignParallax(active: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (
      !active ||
      !el ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;

    let raf = 0;
    let visible = false;
    const update = () => {
      raf = 0;
      if (!visible || document.hidden) return;
      const rect = el.getBoundingClientRect();
      const progress =
        (innerHeight - rect.top) / (innerHeight + rect.height || 1);
      const shift = Math.max(-18, Math.min(18, (0.5 - progress) * 36));
      el.style.setProperty("--campaign-shift", `${shift.toFixed(1)}px`);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        // IntersectionObserver siempre entrega al menos una entrada.
        if (!entry) return;
        visible = entry.isIntersecting;
        if (visible) schedule();
      },
      { rootMargin: "120px" },
    );
    observer.observe(el);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    schedule();
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [active]);
  return ref;
}

export function CampaignImage({
  campaign,
  variant = "wide",
  mobileVariant,
  sizes = "(max-width: 700px) 100vw, 90vw",
  mobileSizes = "100vw",
  className = "",
  children,
  alt,
  priority = false,
  parallax = true,
  reveal = false,
  credit = false,
  decorative = false,
}: CampaignImageProps) {
  const record = CAMPAIGNS[campaign];
  const desktop = pickCampaignVariant(record, variant);
  const chosenMobile =
    mobileVariant === undefined && desktop.name === "wide"
      ? record.variants.portrait
        ? "portrait"
        : record.variants.square
          ? "square"
          : null
      : (mobileVariant ?? null);
  const mobile = chosenMobile
    ? pickCampaignVariant(record, chosenMobile)
    : null;
  const frameRef = useCampaignParallax(parallax);
  const ratioMobile = mobile
    ? `${mobile.variant.width}/${mobile.variant.height}`
    : `${desktop.variant.width}/${desktop.variant.height}`;
  // Reserva borrosa (blur-up): se pinta como fondo del <img>, por detrás de su
  // contenido, de modo que desaparece sola en cuanto llega el archivo real. No
  // añade nodos al DOM ni toca el `aspect-ratio`, que ya fija el marco.
  const placeholder = lqipBackground(campaignFallback(desktop.variant));

  return (
    <div
      ref={frameRef}
      className={`campaign-frame campaign-${desktop.name} ${className}`}
      data-reveal={reveal ? "" : undefined}
      style={
        {
          "--campaign-ratio": `${desktop.variant.width}/${desktop.variant.height}`,
          "--campaign-ratio-mobile": ratioMobile,
        } as CSSProperties
      }
    >
      <picture className="campaign-picture">
        {mobile && chosenMobile !== desktop.name && (
          <>
            <source
              media="(max-width: 700px)"
              type="image/avif"
              srcSet={campaignSrcSetAvif(mobile.variant)}
              sizes={mobileSizes}
            />
            <source
              media="(max-width: 700px)"
              type="image/webp"
              srcSet={campaignSrcSet(mobile.variant)}
              sizes={mobileSizes}
            />
          </>
        )}
        {/* AVIF de escritorio delante del <img>: es el mismo encuadre con un
            43% menos de peso. Un navegador que no sepa decodificarlo descarta
            este <source> por su `type` y cae en el srcSet WebP del <img>, así
            que el orden no puede romperse: móvil primero (con `media`), AVIF
            después, WebP como reserva en el propio <img>. */}
        <source
          type="image/avif"
          srcSet={campaignSrcSetAvif(desktop.variant)}
          sizes={sizes}
        />
        <img
          className="campaign-image"
          src={campaignFallback(desktop.variant)}
          srcSet={campaignSrcSet(desktop.variant)}
          sizes={sizes}
          width={desktop.variant.width}
          height={desktop.variant.height}
          alt={decorative ? "" : (alt ?? record.alt)}
          loading={priority ? "eager" : "lazy"}
          decoding={priority ? "sync" : "async"}
          fetchPriority={priority ? "high" : "auto"}
          draggable="false"
          style={placeholder}
        />
      </picture>
      <div className="campaign-veil" aria-hidden="true" />
      <div className="campaign-filigree" aria-hidden="true">
        <i />
        <i />
      </div>
      {children && <div className="campaign-content">{children}</div>}
      {credit && (
        <span className="campaign-credit tiny-label">{record.credit}</span>
      )}
    </div>
  );
}

/** Tarjeta publicitaria interactiva reusable para arriba, costados e intermedios. */
function PlacementCard({
  placement,
  shop,
  className = "",
  sizes = "(max-width: 700px) 100vw, 45vw",
  compact = false,
}: {
  placement: AdPlacement;
  shop: Maison;
  className?: string;
  sizes?: string;
  compact?: boolean;
}) {
  return (
    <article
      className={`ad-placement ${compact ? "is-compact" : ""} ${className}`}
      data-ad-zone={placement.zone}
      data-reveal
    >
      <CampaignImage
        campaign={placement.campaign}
        variant={placement.variant}
        mobileVariant={placement.mobileVariant}
        sizes={sizes}
        credit={!compact}
      >
        <div className="campaign-copy ad-copy">
          <span className="tiny-label">{placement.eyebrow}</span>
          <h3>{placement.title}</h3>
          <p>{placement.copy}</p>
          <button
            type="button"
            className="ad-cta"
            onClick={() => runPlacementAction(placement.action, shop)}
          >
            {placement.cta}
            <Icon name="arrow" size={13} />
          </button>
        </div>
      </CampaignImage>
    </article>
  );
}

/** 1. PUBLICIDAD SUPERIOR: Díptico de apertura arriba del programa (tras el Hero). */
export function TopCampaignRibbon({ shop }: { shop: Maison }) {
  return (
    <section
      className="top-campaign-ribbon page-width"
      aria-label="Campaña de apertura de la maison"
    >
      <div className="top-campaign-grid">
        <PlacementCard
          placement={AD_PLACEMENTS.topLead}
          shop={shop}
          className="top-campaign-lead"
          sizes="(max-width: 700px) 100vw, 66vw"
        />
        <PlacementCard
          placement={AD_PLACEMENTS.topSide}
          shop={shop}
          className="top-campaign-side"
          sizes="(max-width: 700px) 100vw, 32vw"
        />
      </div>
    </section>
  );
}

/** 2. PUBLICIDAD INTERMEDIA: Entre Galería y El Oráculo, combinando vertical y panorámica. */
export function MidCampaignInterlude({ shop }: { shop: Maison }) {
  return (
    <section
      className="mid-campaign-interlude page-width"
      aria-label="Campaña de entreacto"
    >
      <div className="mid-campaign-grid">
        <PlacementCard
          placement={AD_PLACEMENTS.midLeft}
          shop={shop}
          className="mid-campaign-portrait"
          sizes="(max-width: 700px) 100vw, 34vw"
        />
        <PlacementCard
          placement={AD_PLACEMENTS.midRight}
          shop={shop}
          className="mid-campaign-wide"
          sizes="(max-width: 700px) 100vw, 64vw"
        />
      </div>
    </section>
  );
}

/** 3. PUBLICIDAD A LOS COSTADOS: Rieles laterales sticky que flanquean la vitrina. */
export function SideCampaignRail({
  side,
  shop,
}: {
  side: "left" | "right";
  shop: Maison;
}) {
  const primary =
    side === "left"
      ? AD_PLACEMENTS.railLeftPrimary
      : AD_PLACEMENTS.railRightPrimary;
  const secondary =
    side === "left"
      ? AD_PLACEMENTS.railLeftSecondary
      : AD_PLACEMENTS.railRightSecondary;

  return (
    <aside
      className={`side-campaign-rail rail-${side}`}
      aria-label={
        side === "left"
          ? "Campaña lateral izquierda"
          : "Campaña lateral derecha"
      }
    >
      <div className="side-rail-sticky">
        <PlacementCard
          placement={primary}
          shop={shop}
          compact
          sizes="260px"
          className="rail-card-tall"
        />
        <PlacementCard
          placement={secondary}
          shop={shop}
          compact
          sizes="260px"
          className="rail-card-square"
        />
      </div>
    </aside>
  );
}

/** 4. CABECERA PUBLICITARIA DE LA VITRINA DEL CATÁLOGO. */
export function CatalogCampaign({ shop }: { shop: Maison }) {
  return (
    <div className="catalog-campaign" data-reveal>
      <CampaignImage
        campaign="velvet"
        variant="wide"
        mobileVariant="portrait"
        reveal={false}
        credit
        sizes="(max-width: 700px) 100vw, 92vw"
      >
        <div className="catalog-campaign-copy">
          <span className="tiny-label">
            Plancha de vitrina · 500 esencias · 50 ml y 100 ml
          </span>
          <h3>
            Una colección para <em>leer despacio</em>
          </h3>
          <p>
            Cada expediente despliega su pirámide olfativa animada, notas
            explicadas, acordes y carácter en piel.
          </p>
          <button className="text-link" onClick={() => shop.openOracle()}>
            Encontrar mi expediente
            <Icon name="diagonal" size={14} />
          </button>
        </div>
      </CampaignImage>
    </div>
  );
}

/** 5. CINTILLO PUBLICITARIO INTERCALADO DENTRO DE LA VITRINA. */
export function CatalogMidBanner({ shop }: { shop: Maison }) {
  const placement = AD_PLACEMENTS.catalogMid;
  return (
    <div className="catalog-mid-banner" data-ad-zone={placement.zone} data-reveal>
      <CampaignImage
        campaign={placement.campaign}
        variant={placement.variant}
        mobileVariant={placement.mobileVariant}
        sizes="(max-width: 700px) 100vw, 76vw"
      >
        <div className="campaign-copy catalog-mid-copy">
          <span className="tiny-label">{placement.eyebrow}</span>
          <h3>{placement.title}</h3>
          <p>{placement.copy}</p>
          <button
            type="button"
            className="ad-cta"
            onClick={() => runPlacementAction(placement.action, shop)}
          >
            {placement.cta}
            <Icon name="arrow" size={13} />
          </button>
        </div>
      </CampaignImage>
    </div>
  );
}

interface Story {
  campaign: CampaignKey;
  variant: CampaignVariantName;
  mobileVariant?: CampaignVariantName | null;
  className: string;
  number: string;
  action: string;
  run: (shop: Maison) => void;
}

const STORIES: Story[] = [
  {
    campaign: "velvet",
    variant: "wide",
    mobileVariant: "portrait",
    className: "story-velvet",
    number: "I",
    action: "Explorar la vitrina",
    run: (shop) => shop.browse(),
  },
  {
    campaign: "dawn",
    variant: "portrait",
    mobileVariant: null,
    className: "story-dawn",
    number: "II",
    action: "Descubrir mis notas",
    run: (shop) => shop.openOracle(),
  },
  {
    campaign: "amber",
    variant: "square",
    mobileVariant: null,
    className: "story-amber",
    number: "III",
    action: "Ver las especias",
    run: (shop) => shop.browse(undefined, "lattafa"),
  },
  {
    campaign: "macro",
    variant: "wide",
    mobileVariant: "square",
    className: "story-macro",
    number: "IV",
    action: "Abrir el catálogo",
    run: (shop) => shop.browse(),
  },
];

/** 6. ÁLBUM PUBLICITARIO DE CIERRE (ABAJO) CON CUATRO FORMATOS DISTINTOS. */
export function CampaignStories({ shop }: { shop: Maison }) {
  return (
    <section
      id="campanas"
      className="campaign-stories page-width"
      aria-labelledby="campaign-title"
    >
      <div className="section-heading" data-reveal>
        <div>
          <Eyebrow>El álbum de campaña</Eyebrow>
          <h2 id="campaign-title">
            Cuatro formatos, <em>una sola maison</em>
          </h2>
        </div>
        <p className="campaign-intro">
          Planchas panorámicas, carteles de atelier y estudios de detalle.
          Ilustraciones de referencia, no fotografías de producto.
        </p>
      </div>
      <div className="campaign-grid">
        {STORIES.map((story, i) => {
          const record = CAMPAIGNS[story.campaign];
          return (
            <article
              key={story.campaign}
              className={`campaign-story ${story.className}`}
              data-reveal
              style={{ "--sequence": i } as CSSProperties}
            >
              <CampaignImage
                campaign={story.campaign}
                variant={story.variant}
                mobileVariant={story.mobileVariant}
                credit
                reveal={false}
                sizes="(max-width: 700px) 100vw, (max-width: 1100px) 60vw, 58vw"
              >
                <div className="campaign-copy">
                  <span className="tiny-label">
                    Plancha {story.number} · {record.kicker}
                  </span>
                  <h3>{record.title}</h3>
                  <p>{record.copy}</p>
                </div>
              </CampaignImage>
              <div className="campaign-story-footer">
                <span className="tiny-label">{record.credit}</span>
                <button
                  className="text-link"
                  onClick={() => story.run(shop)}
                  aria-label={`${story.action}, desde la campaña ${record.title}`}
                >
                  {story.action}
                  <Icon name="arrow" size={15} />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
