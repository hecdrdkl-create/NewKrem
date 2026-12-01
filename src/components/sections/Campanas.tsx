import { getImageMeta } from "../../data/imageMeta";
import { lqipBackground } from "../../utils/imagePlaceholder";
import { CAMPAIGNS, PLATES, plateFallback, plateSrcSet } from "../../data/campaigns";

/**
 * Acto VI · Álbum de atelier: la campaña Nocturno como plancha a sangre con
 * su copy sobre veladura de noche (par crema/noche verificado), seguida de la
 * portada vertical y la prosa de campaña con su viñeta.
 */
export function Campanas() {
  const campana = CAMPAIGNS.nocturne;
  const ancha = getImageMeta(plateFallback("nocturne-wide"));
  const portada = getImageMeta(plateFallback("nocturne-portrait"));
  const vineta = getImageMeta(plateFallback("nocturne-square"));
  return (
    <>
      <figure className="album-bleed reveal">
        <picture>
          <source type="image/avif" srcSet={plateSrcSet("nocturne-wide", "avif")} sizes="100vw" />
          <img
            src={plateFallback("nocturne-wide")}
            width={ancha?.w ?? 1376}
            height={ancha?.h ?? 768}
            alt={PLATES["nocturne-wide"].alt}
            loading="lazy"
            style={lqipBackground(plateFallback("nocturne-wide"))}
          />
        </picture>
        <figcaption className="album-copy">
          <p className="act-eyebrow">Campaña {campana.titulo}</p>
          <p className="album-title">{campana.linea}</p>
          <p className="album-text">{campana.copy}</p>
        </figcaption>
      </figure>
      <div className="album-grid">
        <figure className="reveal">
          <picture>
            <source
              type="image/avif"
              srcSet={plateSrcSet("nocturne-portrait", "avif")}
              sizes="(min-width: 900px) 40vw, 100vw"
            />
            <img
              src={plateFallback("nocturne-portrait")}
              width={portada?.w ?? 1024}
              height={portada?.h ?? 1536}
              alt={PLATES["nocturne-portrait"].alt}
              loading="lazy"
              style={lqipBackground(plateFallback("nocturne-portrait"))}
            />
          </picture>
          <figcaption>{PLATES["nocturne-portrait"].credit}</figcaption>
        </figure>
        <div className="album-prosa">
          <p>
            Cada plancha del álbum se deriva de un único original votado en R0:
            los anchos, los formatos y las proporciones los fija el pipeline,
            no el capricho del recorte.
          </p>
          <p>
            El haz de luz entra por la derecha y el frasco la devuelve grabada:
            esa devolución es toda la artillería visual que la campaña
            necesita.
          </p>
          <figure className="reveal">
            <picture>
              <source
                type="image/avif"
                srcSet={plateSrcSet("nocturne-square", "avif")}
                sizes="(min-width: 900px) 30vw, 100vw"
              />
              <img
                src={plateFallback("nocturne-square")}
                width={vineta?.w ?? 900}
                height={vineta?.h ?? 900}
                alt={PLATES["nocturne-square"].alt}
                loading="lazy"
                style={lqipBackground(plateFallback("nocturne-square"))}
              />
            </picture>
            <figcaption>{PLATES["nocturne-square"].credit}</figcaption>
          </figure>
        </div>
      </div>
    </>
  );
}
