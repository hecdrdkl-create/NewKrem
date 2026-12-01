import { useState } from "react";
import { BOUTIQUE_CONFIG, PERFUMES, PRESENTATIONS } from "../../data/catalog";
import type { Maison } from "../../maison/store";
import { lempiras } from "../../utils/moneda";
import {
  buildSelectionSummary,
  getPresentationInfo,
} from "../../utils/orderSummary";
import { useDialogo } from "../ui/dialogo";
import { Icon } from "../ui/icons";

/**
 * La bolsa: dialog lateral con dos lengüetas (bolsa y favoritas), filas con
 * stepper de unidades, cambio de presentación (50 ↔ 100 ml) y retirada, y el
 * boleto editorial que construye buildSelectionSummary con los precios
 * oficiales. Sin WhatsApp en ninguna parte: el boleto se copia o se imprime.
 */
export function Bolsa({ shop }: { shop: Maison }) {
  const ref = useDialogo(shop.panel === "cart");
  const [viendoBoleto, setViendoBoleto] = useState(false);
  const [nombre, setNombre] = useState("");
  const [ciudad, setCiudad] = useState(BOUTIQUE_CONFIG.cities[1] ?? BOUTIQUE_CONFIG.cities[0] ?? "");
  const [nota, setNota] = useState("");

  const total = shop.items.reduce(
    (suma, fila) => suma + getPresentationInfo(fila.presentation).price * fila.quantity,
    0,
  );
  const boleto = buildSelectionSummary({
    items: shop.items,
    customerName: nombre,
    city: ciudad,
    giftNote: nota,
    isChristmas: shop.christmas,
  });

  const copiar = async () => {
    if (!navigator.clipboard) {
      shop.setToast({
        text: "Tu navegador no dejó copiar: selecciona el texto del boleto a mano.",
        at: Date.now(),
      });
      return;
    }
    try {
      await navigator.clipboard.writeText(boleto);
      shop.setToast({ text: "Boleto copiado al portapapeles.", at: Date.now() });
    } catch {
      shop.setToast({
        text: "El portapapeles negó el permiso: selecciona el texto a mano.",
        at: Date.now(),
      });
    }
  };

  return (
    <dialog
      ref={ref}
      className="bolsa"
      aria-labelledby="bolsa-titulo"
      onCancel={(e) => {
        e.preventDefault();
        shop.close();
      }}
    >
      <header className="bolsa-cab">
        <h2 id="bolsa-titulo" className="exp-titulo">
          Tu bolsa
        </h2>
        <button
          type="button"
          className="icon-button"
          aria-label="Cerrar la bolsa"
          onClick={shop.close}
        >
          <Icon name="close" size={16} />
        </button>
      </header>
      <div className="bolsa-lenguetas" role="group" aria-label="Contenido de la bolsa">
        <button
          type="button"
          className="btn lengjeta lengjeta-bolsa"
          aria-pressed={shop.cartTab === "bag"}
          onClick={() => {
            shop.setCartTab("bag");
            setViendoBoleto(false);
          }}
        >
          Bolsa · {shop.count}
        </button>
        <button
          type="button"
          className="btn lengjeta lengjeta-favoritas"
          aria-pressed={shop.cartTab === "favorites"}
          onClick={() => shop.setCartTab("favorites")}
        >
          Favoritas · {shop.favorites.length}
        </button>
      </div>

      {shop.cartTab === "bag" ? (
        viendoBoleto ? (
          <div className="boleto">
            <label className="campo campo--ancho">
              <span>A nombre de</span>
              <input value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="María Ferrera" />
            </label>
            <label className="campo campo--ancho">
              <span>Ciudad de entrega</span>
              <select value={ciudad} onChange={(e) => setCiudad(e.target.value)}>
                {BOUTIQUE_CONFIG.cities.map((c) => (
                  <option value={c} key={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label className="campo campo--ancho">
              <span>Nota de regalo (opcional)</span>
              <textarea value={nota} onChange={(e) => setNota(e.target.value)} rows={3} />
            </label>
            <pre className="boleto-pre">{boleto}</pre>
            <div className="boleto-actos">
              <button type="button" className="btn" onClick={() => setViendoBoleto(false)}>
                Volver a la bolsa
              </button>
              <button type="button" className="btn btn--lleno" onClick={() => void copiar()}>
                Copiar el boleto
              </button>
            </div>
          </div>
        ) : shop.items.length === 0 ? (
          <div className="bolsa-vacia">
            <p>Tu bolsa está vacía: la vitrina espera.</p>
            <button type="button" className="btn" onClick={() => shop.browse()}>
              Ir a la vitrina
            </button>
          </div>
        ) : (
          <>
            <ul className="bolsa-filas">
              {shop.items.map((fila) => {
                const pres = getPresentationInfo(fila.presentation);
                const otra = fila.presentation === "50ml" ? "100ml" : "50ml";
                return (
                  <li className="fila" key={`${fila.perfume.id}-${fila.presentation}`}>
                    <div className="fila-cab">
                      <p className="fila-nombre">{fila.perfume.name}</p>
                      <button
                        type="button"
                        className="icon-button fila-quitar"
                        aria-label={`Quitar ${fila.perfume.name} en ${pres.label} de la bolsa`}
                        onClick={() => shop.remove(fila.perfume.id, fila.presentation)}
                      >
                        <Icon name="close" size={14} />
                      </button>
                    </div>
                    <p className="fila-irma">
                      {fila.perfume.brandName} · {pres.label} · {lempiras(pres.price)} c/u
                    </p>
                    <div className="fila-actos">
                      <div className="fila-paso" role="group" aria-label={`Unidades de ${fila.perfume.name}`}>
                        <button
                          type="button"
                          className="icon-button fila-menos"
                          aria-label={`Restar una unidad de ${fila.perfume.name}`}
                          onClick={() => shop.quantity(fila.perfume.id, fila.presentation, -1)}
                        >
                          −
                        </button>
                        <span className="fila-cantidad" aria-live="polite">
                          {fila.quantity}
                        </span>
                        <button
                          type="button"
                          className="icon-button fila-mas"
                          aria-label={`Sumar una unidad de ${fila.perfume.name}`}
                          onClick={() => shop.quantity(fila.perfume.id, fila.presentation, 1)}
                        >
                          +
                        </button>
                      </div>
                      <div className="fila-tallas" role="group" aria-label="Presentación">
                        <button
                          type="button"
                          className="btn pres-cambio-50"
                          aria-pressed={fila.presentation === "50ml"}
                          onClick={() => shop.changeSize(fila.perfume.id, fila.presentation, "50ml")}
                        >
                          50 ml
                        </button>
                        <button
                          type="button"
                          className="btn pres-cambio-100"
                          aria-pressed={fila.presentation === "100ml"}
                          onClick={() => shop.changeSize(fila.perfume.id, fila.presentation, "100ml")}
                        >
                          100 ml
                        </button>
                      </div>
                      <p className="fila-total">{lempiras(pres.price * fila.quantity)}</p>
                    </div>
                    <p className="fila-otra">
                      <button
                        type="button"
                        className="enlace"
                        onClick={() =>
                          shop.changeSize(fila.perfume.id, fila.presentation, otra)
                        }
                      >
                        Cambiar a {otra === "50ml" ? "50 ml" : "100 ml"}
                      </button>
                    </p>
                  </li>
                );
              })}
            </ul>
            <footer className="bolsa-pie">
              <p className="bolsa-total">
                Total · <strong>{lempiras(total)}</strong>
              </p>
              <button
                type="button"
                className="btn btn--lleno boleto-abrir"
                onClick={() => setViendoBoleto(true)}
              >
                Preparar el boleto
              </button>
            </footer>
          </>
        )
      ) : shop.favorites.length === 0 ? (
        <p className="bolsa-vacia">Aún no guardas favoritas: el corazón de cada ficha las guarda.</p>
      ) : (
        <ul className="bolsa-filas">
          {shop.favorites.map((id) => {
            const p = PERFUMES.find((x) => x.id === id);
            if (!p) return null;
            return (
              <li className="fila fav-fila" key={id}>
                <div className="fila-cab">
                  <p className="fila-nombre">
                    <button type="button" className="enlace" onClick={() => shop.openProduct(p)}>
                      {p.name}
                    </button>
                  </p>
                  <button
                    type="button"
                    className="icon-button fila-quitar"
                    aria-label={`Quitar ${p.name} de favoritas`}
                    onClick={() => shop.favorite(id)}
                  >
                    <Icon name="heart" size={14} />
                  </button>
                </div>
                <p className="fila-irma">
                  {p.brandName} · {PRESENTATIONS.map((pr) => `${pr.ml} ${lempiras(pr.price)}`).join(" · ")}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </dialog>
  );
}
