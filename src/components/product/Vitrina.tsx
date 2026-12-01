import { useEffect, useMemo, useState } from "react";
import {
  BRANDS,
  CATEGORIES,
  PERFUMES,
  PRESENTATIONS,
  type CategoryId,
  type GenderId,
  type Perfume,
} from "../../data/catalog";
import type { Maison } from "../../maison/store";
import { lempiras } from "../../utils/moneda";
import { Icon } from "../ui/icons";

/**
 * Acto V · La vitrina: las 500 esencias con filtros reales (carácter, armario,
 * familia olfativa dominante, ocasión, intensidad y marca) y ventana de 24 en
 * 24 para que el DOM no pague las quinientas fichas de golpe.
 *
 * La familia olfativa no es un campo inventado: es el acuerdo de mayor nivel
 * de cada esencia, leído de sus propios accords.
 */
const PASO = 24;

const OCASIONES: { id: string; label: string }[] = [
  { id: "dia", label: "Día" },
  { id: "noche", label: "Noche" },
  { id: "oficina", label: "Oficina" },
  { id: "cita", label: "Cita" },
  { id: "gala", label: "Gala" },
  { id: "diario", label: "Diario" },
];
const INTENSIDADES: { id: Perfume["intensity"]; label: string }[] = [
  { id: "sutil", label: "Sutil" },
  { id: "moderada", label: "Moderada" },
  { id: "intensa", label: "Intensa" },
];
const CARACTERES: { id: GenderId; label: string }[] = [
  { id: "el", label: "Él" },
  { id: "ella", label: "Ella" },
  { id: "unisex", label: "Unisex" },
];

export function familiaDe(p: Perfume): string {
  const [mayor] = [...p.accords].sort((a, b) => b.level - a.level);
  return mayor?.name ?? "Sin familia";
}

type Filtros = {
  genero?: GenderId | undefined;
  armario?: CategoryId | undefined;
  ocasion?: string | undefined;
  familia?: string | undefined;
  intensidad?: string | undefined;
  marca?: string | undefined;
};

const FAMILIAS = [...new Set(PERFUMES.map(familiaDe))].sort((a, b) =>
  a.localeCompare(b, "es"),
);

export function Vitrina({ shop }: { shop: Maison }) {
  const [filtros, setFiltros] = useState<Filtros>({});
  const [limite, setLimite] = useState(PASO);
  const pedido = shop.catalogRequest;

  // `browse()` (palcos, buscador, oráculo) llega como petición numerada: se
  // adoptan sus filtros y la vitrina vuelve a su primera ventana.
  useEffect(() => {
    setFiltros((f) => ({
      ...f,
      genero: pedido.gender,
      armario: pedido.category,
      ocasion: pedido.occasion,
      familia: pedido.family,
      marca: pedido.brand,
    }));
    setLimite(PASO);
  }, [pedido]);

  const filtradas = useMemo(
    () =>
      PERFUMES.filter(
        (p) =>
          (!filtros.genero || p.gender === filtros.genero) &&
          (!filtros.armario || p.category === filtros.armario) &&
          (!filtros.ocasion || p.occasions.includes(filtros.ocasion as Perfume["occasions"][number])) &&
          (!filtros.familia || familiaDe(p) === filtros.familia) &&
          (!filtros.intensidad || p.intensity === filtros.intensidad) &&
          (!filtros.marca || p.brandName === filtros.marca),
      ),
    [filtros],
  );
  const visibles = filtradas.slice(0, limite);
  const fijar = (cambio: Partial<Filtros>) => {
    setFiltros((f) => ({ ...f, ...cambio }));
    setLimite(PASO);
  };

  return (
    <>
      <div className="filtros" role="group" aria-label="Filtros de la vitrina">
        <label className="campo">
          <span>Carácter</span>
          <select
            value={filtros.genero ?? ""}
            onChange={(e) => fijar({ genero: (e.target.value || undefined) as GenderId | undefined })}
          >
            <option value="">Todos</option>
            {CARACTERES.map((c) => (
              <option value={c.id} key={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
        <label className="campo">
          <span>Armario</span>
          <select
            value={filtros.armario ?? ""}
            onChange={(e) => fijar({ armario: (e.target.value || undefined) as CategoryId | undefined })}
          >
            <option value="">Todos</option>
            {CATEGORIES.map((c) => (
              <option value={c.id} key={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
        <label className="campo">
          <span>Familia</span>
          <select
            value={filtros.familia ?? ""}
            onChange={(e) => fijar({ familia: e.target.value || undefined })}
          >
            <option value="">Todas</option>
            {FAMILIAS.map((f) => (
              <option value={f} key={f}>
                {f}
              </option>
            ))}
          </select>
        </label>
        <label className="campo">
          <span>Ocasión</span>
          <select
            value={filtros.ocasion ?? ""}
            onChange={(e) => fijar({ ocasion: e.target.value || undefined })}
          >
            <option value="">Todas</option>
            {OCASIONES.map((o) => (
              <option value={o.id} key={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        <label className="campo">
          <span>Intensidad</span>
          <select
            value={filtros.intensidad ?? ""}
            onChange={(e) => fijar({ intensidad: e.target.value || undefined })}
          >
            <option value="">Todas</option>
            {INTENSIDADES.map((i) => (
              <option value={i.id} key={i.id}>
                {i.label}
              </option>
            ))}
          </select>
        </label>
        <label className="campo">
          <span>Marca</span>
          <select
            value={filtros.marca ?? ""}
            onChange={(e) => fijar({ marca: e.target.value || undefined })}
          >
            <option value="">Todas</option>
            {BRANDS.map((b) => (
              <option value={b.name} key={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="btn filtros-limpiar"
          onClick={() => {
            setFiltros({});
            setLimite(PASO);
          }}
        >
          Limpiar
        </button>
      </div>
      <p className="vitrina-cuenta" role="status">
        {visibles.length} de {filtradas.length} esencias
        {filtradas.length !== PERFUMES.length ? ` (de ${PERFUMES.length} en el catálogo)` : " del catálogo"}
      </p>
      <ul className="vitrina-grid">
        {visibles.map((p) => {
          const guardada = shop.favorites.includes(p.id);
          return (
            <li key={p.id}>
              <article className="ficha">
                <div className="ficha-cab">
                  <h3>
                    <button
                      type="button"
                      className="ficha-nombre"
                      onClick={() => shop.openProduct(p)}
                    >
                      {p.name}
                    </button>
                  </h3>
                  <button
                    type="button"
                    className="icon-button ficha-corazon"
                    aria-pressed={guardada}
                    aria-label={`${guardada ? "Quitar de favoritas" : "Guardar en favoritas"}: ${p.name}`}
                    onClick={() => shop.favorite(p.id)}
                  >
                    <Icon name="heart" size={16} />
                  </button>
                </div>
                <p className="ficha-irma">
                  {p.brandName} · {p.code}
                </p>
                <p className="ficha-tags">
                  {familiaDe(p)} · {p.intensity} · {p.gender}
                </p>
                <p className="ficha-precios">
                  {PRESENTATIONS.map((pr) => `${pr.ml} ${lempiras(pr.price)}`).join(" · ")}
                </p>
              </article>
            </li>
          );
        })}
      </ul>
      {limite < filtradas.length ? (
        <button
          type="button"
          className="btn vitrina-mas"
          onClick={() => setLimite((l) => l + PASO)}
        >
          Mostrar otras {Math.min(PASO, filtradas.length - limite)} esencias
        </button>
      ) : null}
    </>
  );
}
