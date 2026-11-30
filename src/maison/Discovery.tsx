import { useDeferredValue, useMemo, useState } from "react";
import {
  BRANDS,
  CATEGORIES,
  PERFUMES,
  PRESENTATIONS,
  type Perfume,
  type PresentationId,
} from "../data/catalog";
import {
  OCCASIONS,
  SCENT_FAMILIES,
  applyCatalogFilters,
  type CatalogFilters,
} from "../data/filters";
import {
  consultChristmasGiftOracle,
  consultOracle,
  fuzzyTokenMatch,
  normalizeText,
  type GiftRecipient,
  type GiftStory,
} from "../utils/oracleEngine";
import { PerfumeBottleSVG } from "../components/PerfumeBottleSVG";
import type { Maison } from "./store";
import { Eyebrow, categoryLabel, two } from "../components/ui/primitives";
import { Icon } from "../components/ui/icons";
import { Modal } from "./UI";

function ResultRow({
  p,
  shop,
  price = 250,
  size = "50ml",
  note,
}: {
  p: Perfume;
  shop: Maison;
  price?: number;
  size?: PresentationId;
  note?: string;
}) {
  return (
    <button className="result-row" onClick={() => shop.openProduct(p, size)}>
      <span className={`result-thumbnail tone-${p.gender}`}>
        <PerfumeBottleSVG perfume={p} size="sm" />
      </span>
      <span className="result-body">
        <small className="tiny-label">{p.brandName}</small>
        <strong>{p.name}</strong>
        <small>{note || p.inspirationRef}</small>
      </span>
      <span className="result-end">
        L {price}
        <Icon name="diagonal" size={13} />
      </span>
    </button>
  );
}

/** Grupo de filtros por faceta: un solo valor activo por grupo. */
function FacetGroup({
  label,
  options,
  value,
  onPick,
}: {
  label: string;
  options: Array<[string, string]>;
  // `| undefined` explícito: quien llama pasa el valor de una faceta que puede
  // no estar activa. Con exactOptionalPropertyTypes hace falta declararlo.
  value?: string | undefined;
  onPick: (v: string) => void;
}) {
  return (
    <div className="facet-group">
      <span className="facet-label">{label}</span>
      {options.map(([id, text]) => (
        <button
          key={id}
          type="button"
          className="facet-chip"
          aria-pressed={value === id}
          onClick={() => onPick(id)}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

export function Search({ shop }: { shop: Maison }) {
  const [query, setQuery] = useState("");
  const deferred = useDeferredValue(query.trim());
  const [facets, setFacets] = useState<CatalogFilters>({});
  const hasFacets = Boolean(
    facets.brand || facets.gender || facets.category || facets.occasion || facets.family,
  );

  const toggleFacet = (key: keyof CatalogFilters, value: string) =>
    setFacets((f) => ({ ...f, [key]: f[key] === value ? undefined : value }));

  // Combina búsqueda difusa por texto + filtros por facetas
  const filtered = useMemo(() => {
    let list = applyCatalogFilters(PERFUMES, facets);
    const tokens = deferred
      .split(" ")
      .map((t) => normalizeText(t))
      .filter((t) => t.length >= 2);
    if (tokens.length > 0) {
      list = list
        .map((p) => {
          const hay = normalizeText(
            `${p.name} ${p.inspirationRef} ${p.brandName} ${p.code} ${p.pyramid.top.join(" ")} ${p.pyramid.heart.join(" ")} ${p.pyramid.base.join(" ")} ${p.sensations.join(" ")} ${p.accords.map((a) => a.name).join(" ")}`,
          );
          const score = tokens.reduce(
            (acc, t) => acc + fuzzyTokenMatch(t, hay),
            0,
          );
          return { p, score };
        })
        .filter((x) => x.score >= 0.68)
        .sort((a, b) => b.score - a.score)
        .map((x) => x.p);
    }
    return list;
  }, [deferred, facets]);

  const idle = deferred.length < 2 && !hasFacets;
  // Vitrina en reposo: las mismas tres posiciones del catálogo que antes
  // (6, 4 y 12), en el mismo orden. El flatMap solo garantiza el tipo.
  const idleSeeds: Perfume[] = ([6, 4, 12] as const).flatMap((i) => {
    const seed = PERFUMES[i];
    return seed ? [seed] : [];
  });
  const shown = idle ? idleSeeds : filtered.slice(0, 20);

  const openInCatalog = () =>
    shop.browse(facets.gender, facets.brand, {
      category: facets.category,
      occasion: facets.occasion,
      family: facets.family,
    });

  return (
    <Modal
      title="Buscar fragancias y marcas"
      onClose={shop.close}
      className="search-dialog"
    >
      <div className="panel-content">
        <Eyebrow>El archivo olfativo · 500 esencias</Eyebrow>
        <h2>
          Buscar una <em>esencia</em>
        </h2>
        <div className="large-input">
          <Icon name="search" />
          <input
            data-autofocus
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Nombre, marca o nota olfativa"
            placeholder="Nombre, marca, nota u ocasión..."
            maxLength={100}
          />
        </div>

        {/* Filtros por facetas: marca, colección, categoría, ocasión y aroma */}
        <div className="search-facets">
          <FacetGroup
            label="Marca"
            value={facets.brand}
            onPick={(v) => toggleFacet("brand", v)}
            options={BRANDS.map((b) => [b.id, b.name])}
          />
          <FacetGroup
            label="Colección"
            value={facets.gender}
            onPick={(v) => toggleFacet("gender", v)}
            options={[
              ["el", "Él"],
              ["ella", "Ella"],
              ["unisex", "Unisex"],
            ]}
          />
          <FacetGroup
            label="Categoría"
            value={facets.category}
            onPick={(v) => toggleFacet("category", v)}
            options={CATEGORIES.map((c) => [c.id, c.label])}
          />
          <FacetGroup
            label="Ocasión"
            value={facets.occasion}
            onPick={(v) => toggleFacet("occasion", v)}
            options={OCCASIONS.map((o) => [o.id, o.label])}
          />
          <FacetGroup
            label="Aroma"
            value={facets.family}
            onPick={(v) => toggleFacet("family", v)}
            options={SCENT_FAMILIES.map((f) => [f.id, f.label])}
          />
        </div>
        {hasFacets && (
          <button className="back-link" onClick={() => setFacets({})}>
            <Icon name="close" size={12} />
            Limpiar filtros
          </button>
        )}

        <div className="search-results-head" role="status">
          <span className="result-eyebrow tiny-label">
            {idle
              ? "Selección del atelier"
              : `${filtered.length} de ${PERFUMES.length} esencias`}
          </span>
          {!idle && filtered.length > 20 && (
            <button className="text-link" onClick={openInCatalog}>
              Ver todas en la vitrina
              <Icon name="diagonal" size={12} />
            </button>
          )}
        </div>
        <div className="result-list">
          {shown.map((p) => (
            <ResultRow
              key={p.id}
              p={p}
              shop={shop}
              note={`${categoryLabel[p.category]} · ${p.accords[0]?.name ?? ""}`}
            />
          ))}
        </div>
        {!idle && filtered.length === 0 && (
          <div className="empty-state">
            <Icon name="search" size={28} />
            <h3>No encontramos esa esencia.</h3>
            <p>
              Prueba una marca como Dior o Lattafa, una nota como vainilla, o
              ajusta los filtros de aroma y ocasión.
            </p>
            <button className="text-link" onClick={() => setFacets({})}>
              Limpiar la búsqueda
              <Icon name="close" size={13} />
            </button>
            <button
              className="text-link"
              onClick={() => shop.openOracle(query)}
            >
              Consultar al Oráculo
              <Icon name="arrow" size={15} />
            </button>
          </div>
        )}
        {!idle && filtered.length > 0 && (
          <button
            className="button button-ink full-width search-open-catalog"
            onClick={openInCatalog}
          >
            Explorar {filtered.length} esencias en la vitrina
            <Icon name="arrow" size={15} />
          </button>
        )}
      </div>
    </Modal>
  );
}

export function Program({ shop }: { shop: Maison }) {
  const [page, setPage] = useState(0);
  const [category, setCategory] = useState("");
  const brands = BRANDS.filter((b) => !category || b.category === category);
  const pages = Math.ceil(brands.length / 4);
  return (
    <Modal title="Programa de mano, índice de marcas" onClose={shop.close}>
      <div className="panel-content program-panel">
        <Eyebrow>Programa de mano</Eyebrow>
        <h2>
          Las ocho <em>casas</em>
        </h2>
        <p className="panel-description">
          Nuestras referencias, reunidas en un pequeño archivo olfativo.
        </p>
        <div className="category-tabs">
          {[{ id: "", label: "Todas" }, ...CATEGORIES].map((c) => (
            <button
              key={c.id}
              aria-pressed={category === c.id}
              onClick={() => {
                setCategory(c.id);
                setPage(0);
              }}
            >
              {c.label}
            </button>
          ))}
        </div>
        <div key={`${page}${category}`} className="program-rows changing-copy">
          {brands.slice(page * 4, page * 4 + 4).map((b) => (
            <button key={b.id} onClick={() => shop.browse(undefined, b.id)}>
              <span className="program-number">
                {two(BRANDS.indexOf(b) + 1)}
              </span>
              <span>
                <small className="tiny-label">
                  {categoryLabel[b.category]}
                </small>
                <strong>{b.name}</strong>
                <small>{b.origin}</small>
              </span>
              <i />
              <Icon name="diagonal" size={16} />
            </button>
          ))}
        </div>
        <div className="pagination">
          <button
            className="round-button"
            disabled={!page}
            onClick={() => setPage(page - 1)}
            aria-label="Folio anterior"
          >
            <Icon name="prev" size={13} />
          </button>
          <span className="tiny-label">
            Folio {two(page + 1)} / {two(pages)}
          </span>
          <button
            className="round-button"
            disabled={page + 1 === pages}
            onClick={() => setPage(page + 1)}
            aria-label="Folio siguiente"
          >
            <Icon name="next" size={13} />
          </button>
        </div>
      </div>
    </Modal>
  );
}

const giftStories: { id: GiftStory; title: string; notes: string }[] = [
  {
    id: "brisa-luminosa",
    title: "Una mañana luminosa",
    notes: "Frescura, cítricos y pureza",
  },
  {
    id: "dulzura-dorada",
    title: "Un abrazo dorado",
    notes: "Vainilla, calidez y dulzura",
  },
  {
    id: "terciopelo-nocturno",
    title: "Una noche de gala",
    notes: "Rosas, elegancia y ámbar",
  },
  {
    id: "misterio-imperial",
    title: "Un viaje inesperado",
    notes: "Maderas, especias y misterio",
  },
];

export function Oracle({ shop }: { shop: Maison }) {
  const [ritual, setRitual] = useState(shop.christmas && !shop.oracleQuery);
  const [query, setQuery] = useState(shop.oracleQuery);
  const [reading, setReading] = useState<string | null>(
    shop.oracleQuery || null,
  );
  const [step, setStep] = useState(0);
  const [who, setWho] = useState<GiftRecipient>("sorpresa");
  const [story, setStory] = useState<GiftStory>("brisa-luminosa");
  const [budget, setBudget] = useState<PresentationId>("50ml");
  const suggestions = useMemo(
    () => (reading !== null ? consultOracle(reading) : null),
    [reading],
  );
  const gifts = useMemo(
    () => consultChristmasGiftOracle(who, story, budget),
    [who, story, budget],
  );
  const budgetNumber = reading?.match(
    /(?:hasta|presupuesto(?: de)?|menos de|máximo|maximo)\s*(?:L\s*)?(\d{2,5})|\bL\s*(\d{2,5})/i,
  );
  const maxBudget = budgetNumber
    ? Number(budgetNumber[1] || budgetNumber[2])
    : undefined;
  const affordable = maxBudget === undefined || maxBudget >= 250;
  const suggestionSize =
    maxBudget !== undefined
      ? [...PRESENTATIONS].reverse().find((s) => s.price <= maxBudget)?.id
      : undefined;
  const sceneHeadings = [
    "¿Para quién es el regalo?",
    "¿Qué historia quieres contar?",
    "¿Cuál es tu presupuesto?",
  ];
  return (
    <Modal
      title={ritual ? "El Oráculo de los Regalos" : "El Oráculo olfativo"}
      onClose={shop.close}
      className="oracle-dialog"
    >
      <div className="panel-content">
        <Eyebrow>Consejero olfativo · K E</Eyebrow>
        <h2>
          El <em>Oráculo</em>
        </h2>
        {shop.christmas && (
          <div className="mode-tabs">
            <button aria-pressed={ritual} onClick={() => setRitual(true)}>
              Ritual de regalos
            </button>
            <button aria-pressed={!ritual} onClick={() => setRitual(false)}>
              Consulta libre
            </button>
          </div>
        )}
        {ritual ? (
          <div className="gift-ritual" key={step}>
            {step < 3 ? (
              <>
                <div className="ritual-progress">
                  {[0, 1, 2].map((i) => (
                    <i key={i} className={i <= step ? "complete" : ""} />
                  ))}
                </div>
                <div className="tiny-label">
                  Acto {["I", "II", "III"][step]} de III
                </div>
                <h3>{sceneHeadings[step]}</h3>
                <div className="ritual-options">
                  {step === 0 &&
                    (
                      [
                        ["ella", "Para ella"],
                        ["el", "Para él"],
                        ["unisex", "Para compartir"],
                        ["sorpresa", "Una sorpresa"],
                      ] as const
                    ).map(([id, label], i) => (
                      <button
                        key={id}
                        onClick={() => {
                          setWho(id);
                          setStep(1);
                        }}
                      >
                        <span className="option-index">{two(i + 1)}</span>
                        {label}
                        <Icon name="arrow" size={16} />
                      </button>
                    ))}
                  {step === 1 &&
                    giftStories.map((s, i) => (
                      <button
                        key={s.id}
                        onClick={() => {
                          setStory(s.id);
                          setStep(2);
                        }}
                      >
                        <span className="option-index">{two(i + 1)}</span>
                        <span>
                          {s.title}
                          <small>{s.notes}</small>
                        </span>
                        <Icon name="arrow" size={16} />
                      </button>
                    ))}
                  {step === 2 &&
                    PRESENTATIONS.map((s, i) => (
                      <button
                        key={s.id}
                        onClick={() => {
                          setBudget(s.id);
                          setStep(3);
                        }}
                      >
                        <span className="option-index">{two(i + 1)}</span>
                        <span>
                          L {s.price}
                          <small>
                            {s.label} · {s.subtitle}
                          </small>
                        </span>
                        <Icon name="arrow" size={16} />
                      </button>
                    ))}
                </div>
                {step > 0 && (
                  <button
                    className="back-link"
                    onClick={() => setStep(step - 1)}
                  >
                    <Icon name="prev" size={12} />
                    Volver al acto anterior
                  </button>
                )}
              </>
            ) : (
              <>
                <p className="panel-description">
                  Tres escenas para regalar, elegidas para su historia.
                </p>
                {gifts.map((g) => (
                  <div key={g.perfume.id} className="gift-result">
                    <span className="tiny-label">
                      {g.actNumber} · {g.sceneTitle}
                    </span>
                    <ResultRow
                      p={g.perfume}
                      shop={shop}
                      price={g.price}
                      size={g.presentation}
                      note={g.directorNote}
                    />
                  </div>
                ))}
                <button className="text-link" onClick={() => setStep(0)}>
                  Volver a comenzar
                  <Icon name="arrow" size={14} />
                </button>
              </>
            )}
          </div>
        ) : (
          <>
            <p className="panel-description">
              Describe una sensación. Encontraremos sus notas.
            </p>
            <form
              className="oracle-question"
              onSubmit={(e) => {
                e.preventDefault();
                setReading(query.trim());
              }}
            >
              <label htmlFor="oracle-query" className="tiny-label">
                Tu deseo olfativo
              </label>
              <textarea
                data-autofocus
                id="oracle-query"
                maxLength={220}
                rows={2}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Algo fresco para el calor, hasta L 250..."
              />
              <button className="button button-ink">
                <Icon name="sparkle" size={16} />
                Revelar mis esencias
                <Icon name="arrow" size={16} />
              </button>
            </form>
            {reading === null && (
              <div className="oracle-prompts">
                <span className="tiny-label">Una inspiración</span>
                {[
                  "Algo fresco para el calor",
                  "Dulce para la noche",
                  "Maderas para él, 50 ml",
                ].map((q) => (
                  <button
                    key={q}
                    onClick={() => {
                      setQuery(q);
                      setReading(q);
                    }}
                  >
                    {q}
                    <Icon name="diagonal" size={12} />
                  </button>
                ))}
              </div>
            )}
            {suggestions && (
              <div className="oracle-reading" key={reading} aria-live="polite">
                <div className="result-eyebrow tiny-label">
                  {affordable
                    ? "La lectura de tu esencia"
                    : "Sobre tu presupuesto"}
                </div>
                {!affordable ? (
                  <p>
                    Las presentaciones empiezan en L 250 (50 ml). Puedes probar
                    otra búsqueda o ajustar tu presupuesto.
                  </p>
                ) : (
                  <>
                    <p className="reading-line">
                      {suggestions.detectedMoods.length
                        ? suggestions.detectedMoods.slice(0, 2).join(" · ")
                        : "Una selección de la maison"}
                    </p>
                    {suggestions.results.slice(0, 3).map((r) => {
                      const s = PRESENTATIONS.find(
                        (p) =>
                          p.id === (suggestionSize || r.suggestedPresentation),
                      )!;
                      return (
                        <ResultRow
                          key={r.perfume.id}
                          shop={shop}
                          p={r.perfume}
                          size={s.id}
                          price={s.price}
                          note={`${r.perfume.pyramid.top[0]} · ${r.perfume.pyramid.base[0]} · ${s.label}`}
                        />
                      );
                    })}
                  </>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </Modal>
  );
}
