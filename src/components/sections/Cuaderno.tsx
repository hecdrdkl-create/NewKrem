import { getImageMeta } from "../../data/imageMeta";
import { lqipBackground } from "../../utils/imagePlaceholder";
import { PLATES, plateFallback, plateSrcSet, type PlateKey } from "../../data/campaigns";

/**
 * Acto III · Cuaderno de escenas: las planchas se leen como láminas de un
 * cuaderno de época, cada una con su pie y su crédito. Nada se recorta para
 * caber: cada figura reserva su proporción real (width/height del catálogo).
 */
const LAMINAS: { key: PlateKey; titulo: string }[] = [
  { key: "nocturne-portrait", titulo: "Nocturno · vertical" },
  { key: "nocturne-square", titulo: "Nocturno · viñeta" },
  { key: "hero-mobile", titulo: "Obertura · detalle" },
];

function Lamina({ plate, titulo }: { plate: PlateKey; titulo: string }) {
  const meta = getImageMeta(`${plateFallback(plate)}`);
  return (
    <figure className="reveal">
      <picture>
        <source type="image/avif" srcSet={plateSrcSet(plate, "avif")} sizes="(min-width: 900px) 33vw, 100vw" />
        <img
          src={plateFallback(plate)}
          width={meta?.w ?? 720}
          height={meta?.h ?? 960}
          alt={PLATES[plate].alt}
          loading="lazy"
          style={lqipBackground(plateFallback(plate))}
        />
      </picture>
      <figcaption>
        <span>{titulo}</span>
        <span>{PLATES[plate].credit}</span>
      </figcaption>
    </figure>
  );
}

export function Cuaderno() {
  return (
    <div className="cuaderno-grid">
      {LAMINAS.map((l) => (
        <Lamina key={l.key} plate={l.key} titulo={l.titulo} />
      ))}
    </div>
  );
}
