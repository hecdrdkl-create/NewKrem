import { PERFUMES } from "../../data/catalog";
import { CABINET_FAMILIES } from "../../data/catalogExpansion";
import type { Maison } from "../../maison/store";

/**
 * Acto VII · El gabinete: los cuatro armarios de la colección sobre la banda
 * nocturna. Cada armario declara cuántas esencias guarda (la suma da las 500
 * del catálogo), ofrece tres firmadas de muestra y abre su vitrina filtrada.
 * El acto cierra el recorrido público con su regreso a la obertura.
 */
export function Gabinete({ shop }: { shop: Maison }) {
  const armarios = CABINET_FAMILIES.map((familia) => {
    const esencias = PERFUMES.filter((p) => p.category === familia.key);
    const firmadas = esencias
      .filter((p) => p.bestSellerRank !== undefined)
      .sort((a, b) => (a.bestSellerRank ?? 99) - (b.bestSellerRank ?? 99))
      .slice(0, 3);
    return { ...familia, cuantas: esencias.length, firmadas };
  });
  return (
    <>
      <div className="armarios">
        {armarios.map((armario) => (
          <section className="armario reveal" key={armario.key}>
            <p className="armario-num">
              <span className="armario-cuenta">{armario.cuantas}</span> esencias · {armario.roman}
            </p>
            <h3 className="armario-nombre">{armario.label}</h3>
            <ul className="armario-lista">
              {armario.firmadas.map((p) => (
                <li key={p.id}>
                  <button type="button" className="enlace" onClick={() => shop.openProduct(p)}>
                    {p.name}
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              className="btn"
              onClick={() => shop.browse(undefined, undefined, { category: armario.key })}
            >
              Abrir el armario en la vitrina
            </button>
          </section>
        ))}
      </div>
      <p className="gabinete-cierre">
        Fin del recorrido público de la maison.{" "}
        <a href="#inicio">Volver a la obertura</a>
      </p>
    </>
  );
}
