import { useMemo, useState } from "react";
import type { GiftRecipient, GiftStory, OracleAnalysis } from "../../utils/oracleEngine";
import {
  consultChristmasGiftOracle,
  consultOracle,
} from "../../utils/oracleEngine";
import type { PresentationId } from "../../data/catalog";
import type { Maison } from "../../maison/store";
import { lempiras } from "../../utils/moneda";
import { getPresentationInfo } from "../../utils/orderSummary";

/**
 * Acto IV · El Oráculo: el motor semántico en español trabaja sobre las notas
 * fichadas del catálogo (nunca inventa ingredientes) y devuelve razones
 * legibles. En temporada de diciembre se suma el oráculo de regalos con sus
 * tres escenas.
 */
const DESTINATARIOS: { id: GiftRecipient; label: string }[] = [
  { id: "ella", label: "Para ella" },
  { id: "el", label: "Para él" },
  { id: "unisex", label: "Sin género" },
  { id: "sorpresa", label: "Sorpresa" },
];
const HISTORIAS: { id: GiftStory; label: string }[] = [
  { id: "terciopelo-nocturno", label: "Terciopelo nocturno" },
  { id: "brisa-luminosa", label: "Brisa luminosa" },
  { id: "dulzura-dorada", label: "Dulzura dorada" },
  { id: "misterio-imperial", label: "Misterio imperial" },
];

export function Oraculo({ shop }: { shop: Maison }) {
  const [consulta, setConsulta] = useState("");
  const [lectura, setLectura] = useState<OracleAnalysis>(() => consultOracle(""));
  const [quien, setQuien] = useState<GiftRecipient>("ella");
  const [historia, setHistoria] = useState<GiftStory>("terciopelo-nocturno");
  const [presupuesto, setPresupuesto] = useState<PresentationId>("100ml");
  const escenas = useMemo(
    () =>
      shop.christmas
        ? consultChristmasGiftOracle(quien, historia, presupuesto)
        : [],
    [shop.christmas, quien, historia, presupuesto],
  );

  return (
    <>
      <form
        className="oraculo-forma"
        onSubmit={(e) => {
          e.preventDefault();
          setLectura(consultOracle(consulta));
        }}
      >
        <label className="campo campo--ancho">
          <span>Describe un recuerdo o un ánimo</span>
          <input
            value={consulta}
            onChange={(e) => setConsulta(e.target.value)}
            placeholder="Algo dulce para la noche, con madera y abrigo…"
          />
        </label>
        <button type="submit" className="btn">
          Consultar al oráculo
        </button>
      </form>
      <p className="oraculo-rotulo" role="status">
        {lectura.summaryLabel}
      </p>
      {lectura.detectedMoods.length > 0 ? (
        <ul className="oraculo-animos">
          {lectura.detectedMoods.map((animo) => (
            <li className="medallon" key={animo}>
              {animo}
            </li>
          ))}
        </ul>
      ) : null}
      <div className="recomendaciones">
        {lectura.results.map((rec) => (
          <article className="recomendacion" key={rec.perfume.id}>
            <h3>{rec.perfume.name}</h3>
            <p className="recomendacion-irma">
              {rec.perfume.brandName} · sugerida en {rec.suggestedPresentation === "50ml" ? "50 ml" : "100 ml"}
            </p>
            <p className="recomendacion-razon">{rec.reason}</p>
            <div className="recomendacion-actos">
              <button
                type="button"
                className="btn"
                onClick={() => shop.openProduct(rec.perfume, rec.suggestedPresentation)}
              >
                Ver el expediente
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => shop.add(rec.perfume, rec.suggestedPresentation)}
              >
                Añadir a la bolsa
              </button>
            </div>
          </article>
        ))}
      </div>
      {shop.christmas ? (
        <section className="oraculo-diciembre" aria-label="Oráculo de regalos de diciembre">
          <h3 className="exp-apartado">Oráculo de los regalos</h3>
          <div className="filtros">
            <label className="campo">
              <span>Destinatario</span>
              <select value={quien} onChange={(e) => setQuien(e.target.value as GiftRecipient)}>
                {DESTINATARIOS.map((d) => (
                  <option value={d.id} key={d.id}>
                    {d.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="campo">
              <span>Historia</span>
              <select value={historia} onChange={(e) => setHistoria(e.target.value as GiftStory)}>
                {HISTORIAS.map((h) => (
                  <option value={h.id} key={h.id}>
                    {h.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="campo">
              <span>Presupuesto</span>
              <select
                value={presupuesto}
                onChange={(e) => setPresupuesto(e.target.value as PresentationId)}
              >
                <option value="50ml">
                  50 ml · {lempiras(getPresentationInfo("50ml").price)}
                </option>
                <option value="100ml">
                  100 ml · {lempiras(getPresentationInfo("100ml").price)}
                </option>
              </select>
            </label>
          </div>
          <div className="recomendaciones">
            {escenas.map((escena) => (
              <article className="recomendacion escena" key={escena.actNumber}>
                <p className="exp-folio" aria-hidden="true">
                  {escena.actNumber}
                </p>
                <h3>{escena.sceneTitle}</h3>
                <p className="recomendacion-irma">
                  {escena.perfume.name} · {escena.presentation === "50ml" ? "50 ml" : "100 ml"} · {lempiras(escena.price)}
                </p>
                <p className="recomendacion-razon">{escena.directorNote}</p>
                <button
                  type="button"
                  className="btn"
                  onClick={() => shop.add(escena.perfume, escena.presentation)}
                >
                  Añadir a la bolsa
                </button>
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}
