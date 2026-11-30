import { getImageMeta } from "../../data/imageMeta";
import { lqipBackground } from "../../utils/imagePlaceholder";
import { PLATES, plateFallback, plateSrcSet } from "../../data/campaigns";
import { Icon } from "../ui/icons";

/**
 * Obertura: la plancha votada en R0 a sangre, con el único h1 de la página
 * sobre el cielo crema (zona despejada del encuadre). El texto usa tokens
 * invariantes porque la plancha no cambia con el tema (ver acts.css).
 *
 * CLS cerrado: el <img> lleva width/height del catálogo y el contenedor
 * reserva su caja con min-height propia.
 */
export function Obertura() {
  const meta = getImageMeta("/art/hero-2560.webp");
  return (
    <div className="hero">
      <picture>
        <source
          type="image/avif"
          srcSet={plateSrcSet("hero", "avif")}
          media="(min-width: 701px)"
          sizes="100vw"
        />
        <source
          type="image/webp"
          srcSet={plateSrcSet("hero", "webp")}
          media="(min-width: 701px)"
          sizes="100vw"
        />
        <source
          type="image/avif"
          srcSet={plateSrcSet("hero-mobile", "avif")}
          media="(max-width: 700px)"
          sizes="100vw"
        />
        <source
          type="image/webp"
          srcSet={plateSrcSet("hero-mobile", "webp")}
          media="(max-width: 700px)"
          sizes="100vw"
        />
        <img
          className="hero-img"
          src={plateFallback("hero")}
          width={meta?.w ?? 2560}
          height={meta?.h ?? 1429}
          alt={PLATES.hero.alt}
          fetchPriority="high"
          style={lqipBackground("/art/hero-2560.webp")}
        />
      </picture>
      <div className="hero-copy">
        <p className="act-folio" aria-hidden="true">
          Acto I
        </p>
        <p className="act-eyebrow">La Obertura</p>
        <h1 id="inicio-titulo" className="act-title act-title--lg">
          Krem · Essentía
        </h1>
        <p className="act-lead">
          Perfumería de inspiración hondureña: archivo botánico, frasco grabado
          y latón.
        </p>
        <a className="hero-cta" href="#vitrina">
          Entrar a la vitrina
          <Icon name="arrow" size={16} />
        </a>
      </div>
    </div>
  );
}
