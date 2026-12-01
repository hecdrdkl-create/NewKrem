import { PRESENTATIONS } from "../../data/catalog";
import type { Maison } from "../../maison/store";
import { getPresentationInfo } from "../../utils/orderSummary";
import { lempiras } from "../../utils/moneda";
import { useDialogo } from "../ui/dialogo";
import { Icon } from "../ui/icons";

/**
 * El expediente: dialog modal nativo con la pirámide en tres estratos, los
 * acuerdos con su medidor, y la compra con las dos únicas presentaciones
 * oficiales (50 ml · L 250 y 100 ml · L 350, leídas de PRESENTATIONS).
 *
 * Llegar con `?fragancia=<id>` lo abre en el primer render (lo decide el
 * store); al cerrarse, el parámetro se retira de la URL.
 */
const ESTRATOS: { clave: "top" | "heart" | "base"; nombre: string; nota: string }[] = [
  { clave: "top", nombre: "Salida", nota: "Lo primero que saluda: diez minutos de luz." },
  { clave: "heart", nombre: "Corazón", nota: "El cuerpo que queda cuando la salida se apaga." },
  { clave: "base", nombre: "Fondo", nota: "La memoria que la piel guarda hasta el día siguiente." },
];

export function Expediente({ shop }: { shop: Maison }) {
  const ref = useDialogo(shop.panel === "product");
  const p = shop.product;
  const favorita = shop.favorites.includes(p.id);
  const elegida = getPresentationInfo(shop.size);
  return (
    <dialog
      ref={ref}
      className="expediente"
      aria-labelledby="expediente-titulo"
      onCancel={(e) => {
        e.preventDefault();
        shop.close();
      }}
    >
      <header className="exp-cab">
        <p className="exp-folio" aria-hidden="true">
          {p.code}
        </p>
        <h2 id="expediente-titulo" className="exp-titulo">
          {p.name}
        </h2>
        <p className="exp-irma">
          {p.brandName} · {p.inspirationRef}
        </p>
        <p className="exp-lema">{p.tagline}</p>
        <button
          type="button"
          className="icon-button exp-cierre"
          aria-label="Cerrar el expediente"
          onClick={shop.close}
        >
          <Icon name="close" size={16} />
        </button>
      </header>
      <div className="exp-cuerpo">
        <div className="exp-relato">
          <p>{p.description}</p>
          <h3 className="exp-apartado">Pirámide olfativa</h3>
          {ESTRATOS.map((estrato) => (
            <section className="estrato" key={estrato.clave}>
              <h4>{estrato.nombre}</h4>
              <p className="estrato-nota">{estrato.nota}</p>
              <ul>
                {p.pyramid[estrato.clave].map((nota) => (
                  <li className="medallon" key={nota}>
                    {nota}
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <h3 className="exp-apartado">Acuerdos</h3>
          <ul className="acordes">
            {p.accords.map((acorde) => (
              <li className="acorde" key={acorde.name}>
                <span className="acorde-nombre">{acorde.name}</span>
                <span
                  className="acorde-medidor"
                  role="img"
                  aria-label={`${acorde.name}: ${acorde.level} de 100`}
                >
                  <span style={{ width: `${acorde.level}%` }} />
                </span>
                <span className="acorde-nivel" aria-hidden="true">
                  {acorde.level}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <form
          className="compra"
          onSubmit={(e) => {
            e.preventDefault();
            shop.add(p, shop.size);
          }}
        >
          <fieldset className="pres">
            <legend className="exp-apartado">Presentación</legend>
            {PRESENTATIONS.map((op) => (
              <label className="pres-opt" key={op.id}>
                <input
                  type="radio"
                  name="presentacion"
                  value={op.id}
                  checked={shop.size === op.id}
                  onChange={() => shop.setSize(op.id)}
                />
                <span className="pres-texto">
                  <span className="pres-nombre">
                    {op.label} · {lempiras(op.price)}
                  </span>
                  <span className="pres-sub">{op.subtitle}</span>
                </span>
              </label>
            ))}
          </fieldset>
          <p className="compra-total">
            Esta presentación: <strong>{lempiras(elegida.price)}</strong>
          </p>
          <button type="submit" className="btn btn--lleno">
            Añadir a la bolsa
          </button>
          <button
            type="button"
            className="btn"
            aria-pressed={favorita}
            onClick={() => shop.favorite(p.id)}
          >
            <Icon name="heart" size={16} />
            {favorita ? "En tus favoritas" : "Guardar en favoritas"}
          </button>
        </form>
      </div>
    </dialog>
  );
}
