import { useState } from "react";
import {
  BOUTIQUE_CONFIG,
  PERFUMES,
  PRESENTATIONS,
  type PresentationId,
} from "../data/catalog";
import { PerfumeBottleSVG } from "../components/PerfumeBottleSVG";
import {
  buildSelectionSummary,
  getPresentationInfo,
} from "../utils/orderSummary";
import type { Maison } from "./store";
import { Eyebrow } from "../components/ui/primitives";
import { Icon } from "../components/ui/icons";
import { Modal } from "./UI";

export function Bag({ shop }: { shop: Maison }) {
  const [summaryMode, setSummaryMode] = useState(false);
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [note, setNote] = useState("");
  const [copyState, setCopyState] = useState("");

  const total = shop.items.reduce(
    (n, r) => n + getPresentationInfo(r.presentation).price * r.quantity,
    0,
  );
  const summaryText = buildSelectionSummary({
    items: shop.items,
    customerName: name,
    city,
    giftNote: note,
    isChristmas: shop.christmas,
  });
  const favoriteProducts = PERFUMES.filter((p) =>
    shop.favorites.includes(p.id),
  );
  const isBag = shop.cartTab === "bag";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopyState("Selección copiada al portapapeles");
    } catch {
      setCopyState("Selecciona el texto del resumen para copiarlo");
    }
  };

  return (
    <Modal
      title={summaryMode ? "Resumen de mi selección" : "Mi bolsa y favoritos"}
      drawer
      onClose={shop.close}
    >
      <div className="panel-content bag-panel">
        <Eyebrow>
          {shop.christmas ? "La taquilla de diciembre" : "La taquilla"}
        </Eyebrow>
        <h2>
          {summaryMode ? (
            <>
              Tu <em>selección</em>
            </>
          ) : isBag ? (
            <>
              Mi <em>bolsa</em>
            </>
          ) : (
            <>
              Mis <em>favoritos</em>
            </>
          )}
        </h2>
        {!summaryMode && (
          <div className="mode-tabs">
            <button aria-pressed={isBag} onClick={() => shop.setCartTab("bag")}>
              La bolsa ({shop.count})
            </button>
            <button
              aria-pressed={!isBag}
              onClick={() => shop.setCartTab("favorites")}
            >
              Favoritos ({favoriteProducts.length})
            </button>
          </div>
        )}
        {isBag ? (
          shop.items.length === 0 ? (
            <div className="empty-state">
              <Icon name="bag" size={40} />
              <h3>Una historia por comenzar.</h3>
              <p>
                Tu bolsa está vacía. Encuentra una fragancia en formato de 50 ml
                o 100 ml para tu próximo acto.
              </p>
              <button
                className="button button-ink"
                onClick={() => shop.browse()}
              >
                Explorar la vitrina
                <Icon name="arrow" size={15} />
              </button>
            </div>
          ) : (
            <>
              {!summaryMode ? (
                <div className="bag-lines">
                  {shop.items.map((r) => {
                    const s = getPresentationInfo(r.presentation);
                    return (
                      <div
                        key={`${r.perfume.id}${r.presentation}`}
                        className="bag-item"
                      >
                        <button
                          className={`bag-miniature tone-${r.perfume.gender}`}
                          onClick={() =>
                            shop.openProduct(r.perfume, r.presentation)
                          }
                          aria-label={`Ver ${r.perfume.name}`}
                        >
                          <PerfumeBottleSVG perfume={r.perfume} size="sm" />
                        </button>
                        <div className="bag-item-info">
                          <small className="tiny-label">
                            {r.perfume.brandName}
                          </small>
                          <h3>{r.perfume.name}</h3>
                          <div className="bag-size">
                            <select
                              aria-label={`Cambiar presentación de ${r.perfume.name}`}
                              value={s.id}
                              onChange={(e) =>
                                shop.changeSize(
                                  r.perfume.id,
                                  s.id,
                                  e.target.value as PresentationId,
                                )
                              }
                            >
                              {PRESENTATIONS.map((opt) => (
                                <option key={opt.id} value={opt.id}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                            <span>L {s.price}</span>
                          </div>
                          <div className="quantity-row">
                            <div className="quantity">
                              <button
                                aria-label={`Restar una unidad de ${r.perfume.name}`}
                                onClick={() =>
                                  shop.quantity(
                                    r.perfume.id,
                                    r.presentation,
                                    -1,
                                  )
                                }
                              >
                                <Icon name="minus" size={11} />
                              </button>
                              <span>{r.quantity}</span>
                              <button
                                aria-label={`Añadir una unidad de ${r.perfume.name}`}
                                onClick={() =>
                                  shop.quantity(r.perfume.id, r.presentation, 1)
                                }
                              >
                                <Icon name="plus" size={11} />
                              </button>
                            </div>
                            <button
                              className="icon-button"
                              aria-label={`Eliminar ${r.perfume.name}`}
                              onClick={() =>
                                shop.remove(r.perfume.id, r.presentation)
                              }
                            >
                              <Icon name="remove" size={13} />
                            </button>
                          </div>
                        </div>
                        <b className="line-price">L {s.price * r.quantity}</b>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="checkout-form changing-copy">
                  <button
                    className="back-link"
                    onClick={() => setSummaryMode(false)}
                  >
                    <Icon name="prev" size={12} />
                    Editar mi bolsa
                  </button>
                  <p>
                    Guarda o copia tu boleto de selección con las presentaciones
                    elegidas (50 ml o 100 ml).
                  </p>
                  <label>
                    Tu nombre <small>(opcional)</small>
                    <input
                      autoComplete="given-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="¿Cómo te llamas?"
                      maxLength={70}
                    />
                  </label>
                  <label>
                    Ciudad en Honduras
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                    >
                      <option value="">Seleccionar ciudad</option>
                      {BOUTIQUE_CONFIG.cities.map((c) => (
                        <option key={c}>{c.trim()}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    {shop.christmas
                      ? "Dedicatoria de regalo"
                      : "Nota personal"}{" "}
                    <small>(opcional)</small>
                    <textarea
                      rows={2}
                      maxLength={400}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Escribe aquí tu nota..."
                    />
                  </label>
                  <details className="message-preview" open>
                    <summary>
                      Boleto de selección
                      <Icon name="chevron" size={13} />
                    </summary>
                    <pre>{summaryText}</pre>
                  </details>
                </div>
              )}
              <div className="bag-total">
                <span>Total de fragancias</span>
                <strong>L {total}</strong>
              </div>
              <p className="shipping-note">
                Presentaciones disponibles únicamente en 50 ml (L 250) y 100 ml
                (L 350).
              </p>
              {summaryMode ? (
                <button
                  className="button button-ink full-width"
                  onClick={handleCopy}
                >
                  <Icon name="check" size={16} />
                  {copyState || "Copiar mi selección"}
                </button>
              ) : (
                <button
                  className="button button-ink full-width"
                  onClick={() => {
                    setCopyState("");
                    setSummaryMode(true);
                  }}
                >
                  Revisar mi selección
                  <Icon name="arrow" size={16} />
                </button>
              )}
            </>
          )
        ) : favoriteProducts.length ? (
          <div className="saved-list">
            {favoriteProducts.map((p) => (
              <div className="saved-item" key={p.id}>
                <button onClick={() => shop.openProduct(p)}>
                  <small className="tiny-label">{p.brandName}</small>
                  <strong>{p.name}</strong>
                  <span>Descubrir · Desde L 250</span>
                </button>
                <button
                  className="icon-button"
                  aria-label={`Quitar ${p.name} de favoritos`}
                  onClick={() => shop.favorite(p.id)}
                >
                  <Icon name="heart" size={16} filled />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <Icon name="heart" size={36} />
            <h3>Tu archivo de deseos.</h3>
            <p>Guarda tus esencias preferidas con el corazón de cada ficha.</p>
            <button className="text-link" onClick={() => shop.browse()}>
              Descubrir la colección
              <Icon name="arrow" size={15} />
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}
