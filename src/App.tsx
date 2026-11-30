import { useEffect, useState } from "react";
import { Bag } from "./maison/Boutique";
import { Product } from "./maison/ProductDossier";
import { Oracle, Program, Search } from "./maison/Discovery";
import {
  Catalog,
  Collections,
  FilmGallery,
  OracleInvitation,
} from "./maison/Repertoire";
import {
  CampaignStories,
  MidCampaignInterlude,
  TopCampaignRibbon,
} from "./maison/CampaignMedia";
import { Header, Hero, changeLight } from "./maison/Stage";
import { AnimatedScrollbar } from "./maison/AnimatedScrollbar";
import { Cabinet } from "./maison/Cabinet";
import {
  CursorAtelier,
  KineticBand,
  KineticHeading,
  Magnetic,
  SceneVeil,
} from "./maison/Motion";
import { Eyebrow, Wordmark, goTo } from "./components/ui/primitives";
import { Icon } from "./components/ui/icons";
import { Modal, useReveals } from "./maison/UI";
import { useChoreography } from "./maison/Choreography";
import { useMaison, type Maison } from "./maison/store";

function Prelude() {
  const [visible, setVisible] = useState(() => {
    try {
      return (
        !sessionStorage.getItem("ke_prelu_v2") &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches
      );
    } catch {
      return false;
    }
  });
  useEffect(() => {
    if (!visible) return;
    const t = window.setTimeout(() => {
      setVisible(false);
      try {
        sessionStorage.setItem("ke_prelu_v2", "1");
      } catch {
        /* La bienvenida no requiere almacenamiento. */
      }
    }, 920);
    return () => clearTimeout(t);
  }, [visible]);
  if (!visible) return null;
  return (
    <div
      className="prelude"
      role="status"
      aria-label="Abriendo el teatro de Krem Essentía"
    >
      <div>
        <Wordmark />
        <div className="bottle-conveyor" aria-hidden="true">
          <span>
            {Array.from({ length: 14 }, (_, i) => (
              <i key={i} />
            ))}
          </span>
        </div>
      </div>
      <button onClick={() => setVisible(false)} className="tiny-label">
        Entrar a la maison
      </button>
    </div>
  );
}

function Footer({ shop }: { shop: Maison }) {
  return (
    <footer className="maison-footer">
      <div className="footer-main page-width">
        <div className="footer-brand">
          <a href="#inicio" aria-label="Volver al inicio">
            <Wordmark />
          </a>
          <p>
            Tu esencia, <em>tus reglas.</em>
          </p>
        </div>
        <div className="footer-links">
          <span className="tiny-label">El programa</span>
          <a href="#colecciones">Las colecciones</a>
          <a href="#galeria">El cuaderno olfativo</a>
          <a href="#vitrina">La vitrina</a>
          <a href="#campanas">Campañas</a>
        </div>
        <div className="footer-links">
          <span className="tiny-label">Tu atelier</span>
          <button onClick={() => shop.openOracle()}>El Oráculo</button>
          <button onClick={() => shop.openCart("favorites")}>
            Mis favoritos
          </button>
          <button onClick={() => shop.openCart()}>Mi bolsa de selección</button>
        </div>
        <div className="footer-links">
          <span className="tiny-label">La atmósfera</span>
          <button onClick={() => changeLight(shop)}>
            <Icon name={shop.theme === "light" ? "moon" : "sun"} size={14} />
            {shop.theme === "light" ? "Boutique nocturna" : "Papel y oro"}
          </button>
          <button aria-pressed={shop.christmas} onClick={shop.toggleSeason}>
            <Icon name="sparkle" size={14} />
            {shop.christmas
              ? "Volver a la edición clásica"
              : "Edición de Navidad"}
          </button>
          <span>
            <Icon name="pin" size={14} />
            Honduras · Lempiras
          </span>
        </div>
      </div>
      <div className="footer-legal page-width">
        <span>© {new Date().getFullYear()} Krem · Essentía</span>
        <p>
          Fragancias de inspiración independientes. Las marcas citadas son
          referencias olfativas, sin afiliación comercial.
        </p>
        <a href="#inicio" aria-label="Volver arriba">
          <Icon name="arrow" size={17} />
        </a>
      </div>
    </footer>
  );
}

export default function App() {
  const shop = useMaison();
  useReveals();
  useChoreography();
  return (
    <>
      <a href="#contenido" className="skip-link">
        Saltar al contenido
      </a>
      <Header shop={shop} />
      <AnimatedScrollbar />
      <CursorAtelier />
      <SceneVeil trigger={shop.panel ?? "root"} />
      <main id="contenido">
        <Hero shop={shop} />
        <TopCampaignRibbon shop={shop} />
        <Collections shop={shop} />
        <FilmGallery shop={shop} />
        <MidCampaignInterlude shop={shop} />
        <OracleInvitation shop={shop} />
        <Catalog shop={shop} />
        <section className="gabinete-intro page-width">
          <div className="gabinete-intro-head" data-reveal>
            <div>
              <Eyebrow>Le grand répertoire</Eyebrow>
              <KineticHeading
                text="Quinientas esencias, un solo gesto"
                as="h2"
                className="gabinete-intro-title"
              />
            </div>
            <div className="gabinete-intro-aside">
              <p className="gabinete-intro-copy">
                Recorre el armario completo de la maison: alta costura, Oriente,
                perfumería de autor e íconos contemporáneos, desplegados como
                una colección que no termina.
              </p>
              <Magnetic>
                <button
                  type="button"
                  className="button button-ink"
                  onClick={() => shop.openOracle()}
                >
                  <Icon name="sparkle" size={15} />
                  Hallar mi esencia entre 500
                  <Icon name="arrow" size={15} />
                </button>
              </Magnetic>
            </div>
          </div>
        </section>
        <Cabinet shop={shop} />
        <KineticBand
          tone="gold"
          size="lg"
          items={[
            "Quinientas esencias",
            "Ocho casas de referencia",
            "Una interpretación de su esencia",
            "Honduras · Lempiras",
          ]}
        />
        <CampaignStories shop={shop} />
      </main>
      <Footer shop={shop} />
      {shop.panel === "search" && <Search shop={shop} />}
      {shop.panel === "product" && (
        <Product key={shop.product.id} shop={shop} />
      )}
      {shop.panel === "cart" && <Bag shop={shop} />}
      {shop.panel === "oracle" && <Oracle shop={shop} />}
      {shop.panel === "program" && <Program shop={shop} />}
      {shop.panel === "menu" && (
        <Modal title="Menú de la Maison" drawer onClose={shop.close}>
          <div className="panel-content mobile-nav-panel">
            <Eyebrow>Le programme</Eyebrow>
            <h2>
              La <em>Maison</em>
            </h2>
            <nav aria-label="Navegación móvil">
              {([
                ["inicio", "La Maison"],
                ["colecciones", "Colecciones"],
                ["galeria", "Galería olfativa"],
                ["vitrina", "La vitrina"],
              ] as const).map(([id, text]) => (
                <button
                  key={id}
                  onClick={() => {
                    shop.close();
                    requestAnimationFrame(() => goTo(id));
                  }}
                >
                  {text}
                  <Icon name="diagonal" size={17} />
                </button>
              ))}
              <button onClick={() => shop.openOracle()}>
                El Oráculo
                <Icon name="sparkle" size={17} />
              </button>
            </nav>
            <div className="mobile-settings">
              <button onClick={() => shop.openCart("favorites")}>
                <Icon name="heart" size={15} />
                Mis favoritos ({shop.favorites.length})
              </button>
              <button onClick={() => changeLight(shop)}>
                <Icon name="sun" size={15} />
                Cambiar iluminación
              </button>
              <button onClick={shop.toggleSeason}>
                <Icon name="sparkle" size={15} />
                {shop.christmas ? "Edición clásica" : "Temporada de Navidad"}
              </button>
            </div>
          </div>
        </Modal>
      )}
      {shop.toast && !shop.panel && (
        <div className="cart-toast" role="status">
          <Icon name="check" size={16} />
          <span>{shop.toast.text}</span>
          <button onClick={() => shop.openCart()}>
            Ver bolsa
            <Icon name="arrow" size={13} />
          </button>
        </div>
      )}
      <Prelude />
    </>
  );
}
