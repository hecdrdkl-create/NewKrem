import type { Maison } from "../../maison/store";
import { Icon } from "../ui/icons";
import { Wordmark } from "../ui/primitives";

/** Los siete actos navegables; el octavo id (`contenido`) es el <main>. */
const NAV: { id: string; label: string }[] = [
  { id: "inicio", label: "Obertura" },
  { id: "colecciones", label: "Colecciones" },
  { id: "galeria", label: "Cuaderno" },
  { id: "oraculo", label: "Oráculo" },
  { id: "vitrina", label: "Vitrina" },
  { id: "campanas", label: "Campañas" },
  { id: "gabinete", label: "Gabinete" },
];

export function MaisonHeader({ shop }: { shop: Maison }) {
  const nocturno = shop.theme === "dark";
  return (
    <header className="site-header">
      <div className="header-inner">
        <a
          className="wordmark-link"
          href="#inicio"
          aria-label="Krem · Essentía — ir a la obertura"
        >
          <Wordmark />
        </a>
        <nav className="site-nav" aria-label="Secciones de la maison">
          <ul>
            {NAV.map((n) => (
              <li key={n.id}>
                <a href={`#${n.id}`}>{n.label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="header-tools">
          <button
            type="button"
            className="icon-button"
            aria-label="Buscar en el catálogo (Ctrl + K)"
            onClick={() => shop.setPanel(shop.panel === "search" ? null : "search")}
          >
            <Icon name="search" size={16} />
          </button>
          <button
            type="button"
            className="icon-button header-bolsa"
            aria-label={`Abrir la bolsa: ${shop.count} ${shop.count === 1 ? "artículo" : "artículos"}`}
            onClick={() => shop.openCart("bag")}
          >
            <Icon name="bag" size={16} />
            {shop.count > 0 ? (
              <span className="badge" aria-hidden="true">
                {shop.count}
              </span>
            ) : null}
          </button>
          <button
            type="button"
            className="icon-button"
            aria-pressed={shop.christmas}
            onClick={shop.toggleSeason}
            aria-label={
              shop.christmas
                ? "Salir de la temporada de diciembre"
                : "Entrar en la temporada de diciembre"
            }
          >
            <Icon name="sparkle" size={16} />
          </button>
          <button
            type="button"
            className="icon-button"
            aria-pressed={nocturno}
            onClick={() => shop.setTheme(nocturno ? "light" : "dark")}
            aria-label={nocturno ? "Cambiar al tema papel" : "Cambiar al tema nocturno"}
          >
            <Icon name={nocturno ? "sun" : "moon"} size={16} />
          </button>
        </div>
      </div>
    </header>
  );
}
