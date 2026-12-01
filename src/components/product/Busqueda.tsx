import { useMemo, useState } from "react";
import { quickSearchCatalog } from "../../utils/oracleEngine";
import type { Maison } from "../../maison/store";
import { useDialogo } from "../ui/dialogo";
import { Icon } from "../ui/icons";

/**
 * Buscador rápido (Ctrl/Cmd + K o el lupa de la cabecera): dialog modal con
 * el motor difuso del catálogo. Las marcas filtran la vitrina; las esencias
 * abren su expediente.
 */
export function Busqueda({ shop }: { shop: Maison }) {
  const ref = useDialogo(shop.panel === "search");
  const [q, setQ] = useState("");
  const resultados = useMemo(() => quickSearchCatalog(q), [q]);
  return (
    <dialog
      ref={ref}
      className="busca"
      aria-labelledby="busca-titulo"
      onCancel={(e) => {
        e.preventDefault();
        shop.close();
      }}
    >
      <header className="busca-cab">
        <h2 id="busca-titulo" className="exp-titulo">
          Buscar en la maison
        </h2>
        <button
          type="button"
          className="icon-button"
          aria-label="Cerrar el buscador"
          onClick={shop.close}
        >
          <Icon name="close" size={16} />
        </button>
      </header>
      <label className="campo campo--ancho">
        <span>Nota, marca, código o recuerdo</span>
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Iris, ámbar, ke-07…"
        />
      </label>
      {q.trim() === "" ? (
        <p className="busca-vacia">Escribe al menos dos letras: el oráculo difuso hace el resto.</p>
      ) : (
        <div className="busca-resultados">
          {resultados.brands.length > 0 ? (
            <section>
              <h3 className="exp-apartado">Marcas</h3>
              <ul>
                {resultados.brands.map((b) => (
                  <li key={b.id}>
                    <button
                      type="button"
                      className="busca-fila"
                      onClick={() => shop.browse(undefined, b.name)}
                    >
                      {b.name} · ver su vitrina
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {resultados.perfumes.length > 0 ? (
            <section>
              <h3 className="exp-apartado">Esencias</h3>
              <ul>
                {resultados.perfumes.map((p) => (
                  <li key={p.id}>
                    <button type="button" className="busca-fila" onClick={() => shop.openProduct(p)}>
                      {p.name} · {p.brandName}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {resultados.brands.length === 0 && resultados.perfumes.length === 0 ? (
            <p className="busca-vacia">Nada coincide todavía: prueba con otra nota u otro recuerdo.</p>
          ) : null}
        </div>
      )}
    </dialog>
  );
}
