// ============================================================================
// KREM · ESSENTÍA — EXPEDIENTE EDITORIAL DE PERFUME
// Pirámide olfativa animada con espacios para imágenes de notas, evolución,
// acordes y presentaciones exclusivas de 50 ml y 100 ml.
// ============================================================================

import { useEffect, useState, type CSSProperties } from "react";
import { PRESENTATIONS, type Perfume } from "../data/catalog";
import {
  CAMPAIGNS,
  type CampaignKey,
  type CampaignVariantName,
} from "../data/campaigns";
import {
  PHASE_DETAILS,
  climateLabel,
  describeNote,
  getEditorial,
  intensityLabel,
  occasionLabel,
  type OlfactivePhase,
} from "../data/editorial";
import {
  NOTE_TONE_LABELS,
  getNoteImageSrc,
  getNoteTone,
  slugifyNote,
} from "../data/noteMedia";
import { PerfumeBottleSVG } from "../components/PerfumeBottleSVG";
import { getPresentationInfo } from "../utils/orderSummary";
import { CampaignImage } from "./CampaignMedia";
import type { Maison } from "./store";
import {
  Eyebrow,
  categoryLabel,
  genderLabel,
  two,
} from "../components/ui/primitives";
import { Icon } from "../components/ui/icons";
import { Modal } from "./UI";

type TabId = "piramide" | "evolucion" | "caracter";

const TABS: Array<{ id: TabId; label: string }> = [
  { id: "piramide", label: "Pirámide olfativa" },
  { id: "evolucion", label: "La evolución" },
  { id: "caracter", label: "Acordes y carácter" },
];

const PHASES: OlfactivePhase[] = ["top", "heart", "base"];

/**
 * Fase siguiente en el ciclo Salida → Corazón → Fondo → Salida.
 * Reproduce la aritmética original `(PHASES.indexOf(phase) + 1) % 3` sin
 * cambiar de resultado: si la fase no estuviera en la lista, indexOf da -1 y
 * el ciclo arranca en "top", igual que antes.
 */
function nextPhase(phase: OlfactivePhase): OlfactivePhase {
  return PHASES[(PHASES.indexOf(phase) + 1) % 3] ?? "top";
}

/** Primera nota de un estrato; los estratos del catálogo nunca vienen vacíos. */
function leadNote(notes: string[]): string {
  return notes[0] ?? "";
}

const CAMPAIGN_BY_CATEGORY: Record<Perfume["category"], CampaignKey> = {
  disenador: "velvet",
  arabe: "amber",
  nicho: "dawn",
  celebridad: "macro",
};

const INSET_VARIANT: Record<CampaignKey, CampaignVariantName> = {
  velvet: "square",
  macro: "square",
  dawn: "portrait",
  amber: "square",
};

/** Frasco táctil: cada pulsación revela la fase siguiente de la pirámide. */
function ScentStudy({
  p,
  phase,
  pulse,
  onAdvance,
}: {
  p: Perfume;
  phase: OlfactivePhase;
  pulse: number;
  onAdvance: () => void;
}) {
  const current = PHASE_DETAILS[phase];
  const next = PHASE_DETAILS[nextPhase(phase)];
  return (
    <div className={`detail-art dossier-study tone-${p.gender}`}>
      <div
        className="detail-landscape"
        style={{ backgroundImage: `url(/art/${p.gender}.webp)` }}
      />
      <span className="tiny-label detail-fig">Planche {p.code}</span>
      <button
        className="scent-study"
        aria-label={`Revelar la fase de ${next.label.toLowerCase()}`}
        onClick={onAdvance}
      >
        <span className="detail-bottle">
          <PerfumeBottleSVG perfume={p} size="xl" showVapor />
        </span>
        {pulse > 0 && (
          <span className="scent-mist" key={pulse} aria-hidden="true">
            {Array.from({ length: 12 }, (_, i) => (
              <i
                key={i}
                style={
                  {
                    "--mist-x": `${Math.cos(i * 2.4) * 68}px`,
                    "--mist-y": `${-38 - (i % 5) * 13}px`,
                    "--mist-delay": `${i * 24}ms`,
                  } as CSSProperties
                }
              />
            ))}
          </span>
        )}
        <span className="scent-caption">
          <span className="tiny-label">
            Acto {current.numeral} · {current.label}
          </span>
          <span
            className="scent-note"
            key={`note-${pulse}-${phase}`}
            aria-live="polite"
          >
            {p.pyramid[phase][0]}
          </span>
          <span className="scent-hint">
            {current.stage} · Siguiente nota
            <Icon name="arrow" size={12} />
          </span>
        </span>
      </button>
    </div>
  );
}

/** Medallón individual de una nota con ranura preparada para fotografía propia. */
function NoteMedallion({
  note,
  phase,
  selected,
  index,
  onSelect,
}: {
  note: string;
  phase: OlfactivePhase;
  selected: boolean;
  index: number;
  onSelect: () => void;
}) {
  const [imgMissing, setImgMissing] = useState(false);
  const src = getNoteImageSrc(note);
  const tone = getNoteTone(note);
  const slug = slugifyNote(note);

  return (
    <button
      type="button"
      className={`note-medallion note-tone-${tone} ${selected ? "is-selected" : ""}`}
      aria-pressed={selected}
      data-note-slug={slug}
      data-note-src={src}
      style={{ "--sequence": index } as CSSProperties}
      onClick={onSelect}
    >
      <span className="note-photo-slot" aria-hidden="true">
        {!imgMissing ? (
          <img
            src={src}
            alt=""
            loading="lazy"
            decoding="async"
            onError={() => setImgMissing(true)}
          />
        ) : (
          <span className="note-slot-botanical">
            <span className="note-slot-ring" />
            <span className="note-slot-initial">{note.charAt(0)}</span>
            <span className="note-slot-family">{NOTE_TONE_LABELS[tone]}</span>
          </span>
        )}
      </span>
      <span className="note-medallion-name">{note}</span>
      <span className="note-medallion-phase">
        {PHASE_DETAILS[phase].numeral} · {PHASE_DETAILS[phase].label}
      </span>
    </button>
  );
}

/** Pirámide olfativa animada en tres estratos con ranuras para fotos de cada nota. */
function AnimatedOlfactivePyramid({
  p,
  activePhase,
  onChangePhase,
}: {
  p: Perfume;
  activePhase: OlfactivePhase;
  onChangePhase: (ph: OlfactivePhase) => void;
}) {
  const [selectedNote, setSelectedNote] = useState<{
    note: string;
    phase: OlfactivePhase;
  }>({
    note: leadNote(p.pyramid.top),
    phase: "top",
  });
  const [touring, setTouring] = useState(false);

  useEffect(() => {
    setSelectedNote({
      note: leadNote(p.pyramid[activePhase]),
      phase: activePhase,
    });
  }, [p.id, activePhase, p.pyramid]);

  useEffect(() => {
    if (!touring) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setTouring(false);
      return;
    }
    const timer = window.setInterval(() => {
      const next = nextPhase(activePhase);
      onChangePhase(next);
    }, 2600);
    return () => window.clearInterval(timer);
  }, [touring, activePhase, onChangePhase]);

  const activeIndex = PHASES.indexOf(activePhase);
  const selectedTone = getNoteTone(selectedNote.note);
  const expectedPath = getNoteImageSrc(selectedNote.note);

  return (
    <div
      className="pyramid-stage"
      data-active-tier={activePhase}
      style={{ "--tier-index": activeIndex } as CSSProperties}
    >
      <div className="pyramid-toolbar">
        <div className="pyramid-tier-pills" role="group" aria-label="Niveles de la pirámide">
          {PHASES.map((ph) => {
            const info = PHASE_DETAILS[ph];
            return (
              <button
                key={ph}
                type="button"
                aria-pressed={activePhase === ph}
                onClick={() => {
                  setTouring(false);
                  onChangePhase(ph);
                }}
              >
                <span>{info.numeral}</span>
                {info.label}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          className="pyramid-tour-btn"
          aria-pressed={touring}
          onClick={() => setTouring((v) => !v)}
        >
          <Icon name={touring ? "pause" : "play"} size={11} />
          {touring ? "Pausar recorrido" : "Animar pirámide"}
        </button>
      </div>

      {/* Arquitectura piramidal escalonada con trazado geométrico animado */}
      <div className="pyramid-architecture">
        <svg
          className="pyramid-geometry"
          viewBox="0 0 600 420"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <polygon
            className="pyramid-outline"
            points="300,12 584,408 16,408"
          />
          <polygon
            className="pyramid-outline-inner"
            points="300,32 558,396 42,396"
          />
          <line className="pyramid-axis" x1="300" y1="12" x2="300" y2="408" />
          <line className="pyramid-split" x1="204" y1="146" x2="396" y2="146" />
          <line className="pyramid-split" x1="110" y1="278" x2="490" y2="278" />
        </svg>

        <div className="pyramid-tiers">
          {PHASES.map((ph, tierIdx) => {
            const info = PHASE_DETAILS[ph];
            const isTierActive = activePhase === ph;
            return (
              <div
                key={ph}
                className={`pyramid-tier tier-${ph} ${isTierActive ? "is-active" : ""}`}
                style={{ "--tier-delay": `${tierIdx * 110}ms` } as CSSProperties}
                onClick={() => {
                  if (activePhase !== ph) {
                    setTouring(false);
                    onChangePhase(ph);
                  }
                }}
              >
                <div className="pyramid-tier-header">
                  <span className="tiny-label">
                    Nivel {info.numeral} · {info.label}
                  </span>
                  <span className="pyramid-tier-stage">{info.stage}</span>
                </div>
                <div className="pyramid-note-row">
                  {p.pyramid[ph].map((note, idx) => (
                    <NoteMedallion
                      key={note}
                      note={note}
                      phase={ph}
                      index={idx}
                      selected={
                        selectedNote.note === note && selectedNote.phase === ph
                      }
                      onSelect={() => {
                        setTouring(false);
                        onChangePhase(ph);
                        setSelectedNote({ note, phase: ph });
                      }}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Visor sincronizado de la nota seleccionada */}
      <div
        className="pyramid-spotlight"
        key={`${selectedNote.phase}-${selectedNote.note}`}
        aria-live="polite"
      >
        <div className="pyramid-spotlight-head">
          <span className="tiny-label">
            {PHASE_DETAILS[selectedNote.phase].numeral} ·{" "}
            {PHASE_DETAILS[selectedNote.phase].label} ·{" "}
            {NOTE_TONE_LABELS[selectedTone]}
          </span>
          <code className="note-slot-path" title="Ruta lista para tu imagen de nota">
            public{expectedPath}
          </code>
        </div>
        <h4>{selectedNote.note}</h4>
        <p>{describeNote(selectedNote.note, selectedNote.phase)}</p>
      </div>
    </div>
  );
}

export function Product({ shop }: { shop: Maison }) {
  const [tab, setTab] = useState<TabId>("piramide");
  const [phase, setPhase] = useState<OlfactivePhase>("top");
  const [pulse, setPulse] = useState(0);

  const p = shop.product;
  const editorial = getEditorial(p);
  const size = getPresentationInfo(shop.size);
  const fav = shop.favorites.includes(p.id);
  const campaignKey = CAMPAIGN_BY_CATEGORY[p.category];
  const campaign = CAMPAIGNS[campaignKey];
  const tabIndex = TABS.findIndex((t) => t.id === tab);

  const choosePhase = (next: OlfactivePhase) => {
    setPhase(next);
    setPulse((v) => v + 1);
  };
  const advancePhase = () =>
    choosePhase(nextPhase(phase));

  const phaseNarrative =
    phase === "top"
      ? editorial.opening
      : phase === "heart"
        ? editorial.heart
        : editorial.drydown;

  return (
    <Modal
      title={`Expediente olfativo de ${p.name}`}
      onClose={shop.close}
      wide
      className="product-dialog product-dialog-expanded"
    >
      <article className="dossier">
        {/* Cabecera publicitaria, con recorte propio en móvil. */}
        <header className="dossier-hero">
          <CampaignImage
            campaign={campaignKey}
            variant="wide"
            className="dossier-hero-media"
            priority
            parallax={false}
            sizes="(max-width: 700px) 100vw, min(1180px, 96vw)"
          >
            <div className="dossier-hero-copy">
              <span className="tiny-label">
                Expediente {p.code} · {campaign.kicker}
              </span>
              <h2>{p.name}</h2>
              <p>«{editorial.quote}»</p>
            </div>
          </CampaignImage>
        </header>

        {/* Identidad, contexto y ficha técnica breve. */}
        <section
          className="dossier-summary"
          aria-label="Identidad de la fragancia"
        >
          <div className="dossier-summary-copy">
            <Eyebrow>
              {categoryLabel[p.category]} · {genderLabel[p.gender]} ·{" "}
              {p.brandName}
            </Eyebrow>
            <p className="dossier-inspiration">{p.inspirationRef}</p>
            <p className="dossier-description">{p.description}</p>
            {shop.christmas && (
              <p className="dossier-season">
                <Icon name="sparkle" size={14} />
                {p.christmasScene}
              </p>
            )}
            <ul className="dossier-tags" aria-label="Perfil de uso">
              <li>{intensityLabel[p.intensity]}</li>
              {p.climates.map((c) => (
                <li key={c}>{climateLabel[c] ?? c}</li>
              ))}
              {p.occasions.slice(0, 3).map((o) => (
                <li key={o}>{occasionLabel[o] ?? o}</li>
              ))}
            </ul>
          </div>
          <dl className="dossier-facts">
            <div>
              <dt>Familia olfativa</dt>
              <dd>{editorial.family}</dd>
            </div>
            <div>
              <dt>Capítulo</dt>
              <dd>{editorial.chapter}</dd>
            </div>
            <div>
              <dt>Mejor momento</dt>
              <dd>{editorial.bestMoment}</dd>
            </div>
            <div>
              <dt>Piel y pH</dt>
              <dd>{editorial.skin}</dd>
            </div>
          </dl>
        </section>

        <div className="dossier-body">
          {/* Columna visual: frasco interactivo y campaña de formato reducido. */}
          <aside
            className="dossier-visual"
            aria-label="Estudio visual del perfume"
          >
            <ScentStudy
              p={p}
              phase={phase}
              pulse={pulse}
              onAdvance={advancePhase}
            />
            <div className="dossier-inset">
              <CampaignImage
                campaign={campaignKey}
                variant={INSET_VARIANT[campaignKey]}
                mobileVariant={null}
                credit
                className="dossier-inset-media"
                sizes="(max-width: 900px) 100vw, 34vw"
              >
                <div className="dossier-inset-copy">
                  <span className="tiny-label">Lámina de campaña</span>
                  <p>{editorial.chapter}</p>
                </div>
              </CampaignImage>
            </div>
            <p className="dossier-visual-note">
              Toca el frasco para recorrer sus tres actos olfativos.
            </p>
          </aside>

          {/* Columna editorial: 3 lecturas (Pirámide animada, Evolución, Acordes y carácter). */}
          <section className="dossier-detail" aria-label="Información olfativa">
            <div
              className="dossier-tabs dossier-tabs-three"
              role="tablist"
              aria-label="Secciones del expediente"
              style={{ "--tab-index": tabIndex } as CSSProperties}
            >
              {TABS.map((t) => (
                <button
                  key={t.id}
                  id={`dossier-tab-${t.id}`}
                  role="tab"
                  aria-selected={tab === t.id}
                  aria-controls="dossier-panel"
                  onClick={() => setTab(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div
              className="dossier-panel"
              id="dossier-panel"
              role="tabpanel"
              aria-labelledby={`dossier-tab-${tab}`}
              tabIndex={0}
              key={tab}
            >
              {tab === "piramide" && (
                <AnimatedOlfactivePyramid
                  p={p}
                  activePhase={phase}
                  onChangePhase={choosePhase}
                />
              )}

              {tab === "evolucion" && (
                <div className="evolution-study">
                  <div className="phase-selector" aria-label="Fases olfativas">
                    {PHASES.map((ph, i) => {
                      const info = PHASE_DETAILS[ph];
                      return (
                        <button
                          key={ph}
                          aria-pressed={phase === ph}
                          onClick={() => choosePhase(ph)}
                          style={{ "--sequence": i } as CSSProperties}
                        >
                          <span className="phase-numeral">{info.numeral}</span>
                          <span>
                            <b>{info.label}</b>
                            <small>{info.stage}</small>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="phase-chapter" key={phase}>
                    <span className="tiny-label">
                      Acto {PHASE_DETAILS[phase].numeral} ·{" "}
                      {PHASE_DETAILS[phase].label}
                    </span>
                    <p className="phase-narrative">{phaseNarrative}</p>
                    <p className="phase-explanation">
                      {PHASE_DETAILS[phase].note}
                    </p>
                    <ul className="note-glossary">
                      {p.pyramid[phase].map((note, i) => (
                        <li
                          key={note}
                          style={{ "--sequence": i } as CSSProperties}
                        >
                          <b>{note}</b>
                          <span>{describeNote(note, phase)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {tab === "caracter" && (
                <div className="character-study">
                  <div className="accord-study">
                    <h3>Acordes principales</h3>
                    {p.accords.map((a, i) => (
                      <div
                        className="accord-line"
                        key={a.name}
                        style={
                          {
                            "--sequence": i,
                            "--level": a.level / 100,
                            "--accord": a.color,
                          } as CSSProperties
                        }
                      >
                        <span>
                          {a.name}
                          <b>{a.level}%</b>
                        </span>
                        <i>
                          <em />
                        </i>
                      </div>
                    ))}
                    <div className="craft-note">
                      <Eyebrow>Nota de composición</Eyebrow>
                      <p>{editorial.craft}</p>
                      <p className="craft-discovery">
                        <Icon name="sparkle" size={14} />
                        {editorial.discovery}
                      </p>
                    </div>
                  </div>

                  <div className="usage-map">
                    <h3>Perfil y armonía</h3>
                    <p>{editorial.wear}</p>
                    <dl>
                      <div>
                        <dt>Carácter</dt>
                        <dd>{intensityLabel[p.intensity]}</dd>
                      </div>
                      <div>
                        <dt>Climas afines</dt>
                        <dd>
                          {p.climates
                            .map((c) => climateLabel[c] ?? c)
                            .join(" · ")}
                        </dd>
                      </div>
                      <div>
                        <dt>Ocasiones</dt>
                        <dd>
                          {p.occasions
                            .map((o) => occasionLabel[o] ?? o)
                            .join(" · ")}
                        </dd>
                      </div>
                      <div>
                        <dt>Cómo acompañarlo</dt>
                        <dd>{editorial.layering}</dd>
                      </div>
                    </dl>
                    <div className="mood-row" aria-label="Estado de ánimo">
                      {editorial.mood.map((m) => (
                        <span key={m}>{m}</span>
                      ))}
                    </div>
                    <p className="performance-disclaimer">
                      Cada perfume evoluciona de manera única según el pH y la
                      química natural de la piel, por eso preferimos describir
                      sus acordes y carácter sin prometer cifras rígidas.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Selección de tamaño exclusivo: 50 ml o 100 ml (sin WhatsApp). */}
            <section
              className="dossier-commerce"
              aria-label="Presentaciones disponibles"
            >
              <div className="dossier-commerce-head">
                <Eyebrow>La presentación</Eyebrow>
                <span>
                  {size.label} · L {size.price}
                </span>
              </div>
              <div className="size-selector dossier-sizes dossier-sizes-two">
                {PRESENTATIONS.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => shop.setSize(s.id)}
                    aria-pressed={shop.size === s.id}
                    title={s.subtitle}
                  >
                    <span>{s.label}</span>
                    <small>L {s.price}</small>
                  </button>
                ))}
              </div>
              <div className="detail-buy">
                <button
                  className="button button-ink"
                  onClick={() => {
                    shop.add(p, shop.size);
                    shop.openCart();
                  }}
                >
                  <Icon name="bag" size={15} />
                  Añadir a la bolsa · {size.label} · L {size.price}
                  <Icon name="arrow" size={15} />
                </button>
                <button
                  className="save-product"
                  onClick={() => shop.favorite(p.id)}
                  aria-label={
                    fav ? "Quitar de mis favoritos" : "Guardar en mis favoritos"
                  }
                  aria-pressed={fav}
                >
                  <Icon name="heart" size={18} filled={fav} />
                </button>
              </div>
              <p className="detail-disclaimer">
                Una interpretación de su esencia. Presentaciones exclusivas de
                50 ml y 100 ml. Imágenes de campaña ilustradas.
              </p>
            </section>
          </section>
        </div>

        <footer className="dossier-footer">
          <span className="tiny-label">
            Krem · Essentía · {p.code} · Folio {two(PHASES.length)}
          </span>
          <span className="tiny-label">Fin del expediente</span>
        </footer>
      </article>
    </Modal>
  );
}
