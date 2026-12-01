import { MaisonFooter } from "./components/shell/MaisonFooter";
import { MaisonHeader } from "./components/shell/MaisonHeader";
import { Act, ActHeading } from "./components/ui/primitives";
import { Campanas } from "./components/sections/Campanas";
import { Colecciones } from "./components/sections/Colecciones";
import { Cuaderno } from "./components/sections/Cuaderno";
import { Gabinete } from "./components/sections/Gabinete";
import { Obertura } from "./components/sections/Obertura";
import { RielProgreso } from "./components/shell/RielProgreso";
import { useMotionReduced, useReveals } from "./motion/motionPref";
import { Bolsa } from "./components/product/Bolsa";
import { Busqueda } from "./components/product/Busqueda";
import { Expediente } from "./components/product/Expediente";
import { Oraculo } from "./components/product/Oraculo";
import { Vitrina } from "./components/product/Vitrina";
import { useMaison } from "./maison/store";

/**
 * Los siete actos del recorrido más el <main id="contenido"> completan los
 * ocho ids del contrato de enlaces profundos (`SECCIONES` en store.ts).
 * El tono alterna superficie plana, pozo hundido y banda nocturna: es el
 * ritmo editorial del Déco rehecho.
 *
 * R3 montó el producto y la compra: el Oráculo (IV) y la vitrina de 500 (V)
 * componen sus actos, y el expediente, la bolsa con su boleto y el buscador
 * viven como diálogos nativos al final del árbol. R4 compone el gabinete
 * (VII), el riel de progreso y los revelados por scroll, todo tras el gate
 * de `prefers-reduced-motion`.
 */

export default function App() {
  const shop = useMaison();
  const movimientoReducido = useMotionReduced();
  useReveals(movimientoReducido);
  return (
    <>
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>
      <MaisonHeader shop={shop} />
      <RielProgreso />
      <main id="contenido">
        {/* I · a sangre: la plancha votada en R0 con el único h1 de la página */}
        <Act id="inicio" titleId="inicio-titulo" bleed>
          <Obertura />
        </Act>

        <Act id="colecciones" titleId="colecciones-titulo" tone="sunken">
          <ActHeading
            id="colecciones-titulo"
            folio="II"
            eyebrow="Tres Palcos"
            title="Colecciones por carácter"
            lead="Él, Ella y Unisex: tres temperamentos de una misma mano."
          />
          <p className="act-note">
            Cada palco abre la vitrina ya filtrada por su carácter: el temperamento
            abre la puerta, no el género de quien lo lleva.
          </p>
          <Colecciones shop={shop} />
        </Act>

        <Act id="galeria" titleId="galeria-titulo" textura>
          <ActHeading
            id="galeria-titulo"
            folio="III"
            eyebrow="Galería de Escenas"
            title="El cuaderno de escenas"
            lead="Planchas de campaña y láminas de referencia, leídas despacio."
          />
          <p className="act-note">
            El cuaderno conserva cada plancha con su crédito y su proporción
            original: nada se recorta para caber.
          </p>
          <Cuaderno />
        </Act>

        <Act id="oraculo" titleId="oraculo-titulo" tone="sunken">
          <ActHeading
            id="oraculo-titulo"
            folio="IV"
            eyebrow="Consejero de Autor"
            title="El Oráculo"
            lead="Describe un recuerdo; el oráculo devuelve una familia y una esencia."
          />
          <p className="act-note">
            El consejero trabaja sobre las notas del catálogo: ninguna
            recomendación inventa ingredientes que la maison no tenga fichados.
          </p>
          <Oraculo shop={shop} />
        </Act>

        <Act id="vitrina" titleId="vitrina-titulo">
          <ActHeading
            id="vitrina-titulo"
            folio="V"
            eyebrow="Le Catalogue"
            title="La vitrina de la maison"
            lead="Quinientas esencias con nombre propio, filtradas por familia, ocasión y carácter."
          />
          <p className="act-note">
            Cada expediente despliega su pirámide en tres registros y sus dos
            presentaciones únicas: 50 ml y 100 ml.
          </p>
          <Vitrina shop={shop} />
        </Act>

        <Act id="campanas" titleId="campanas-titulo" tone="sunken">
          <ActHeading
            id="campanas-titulo"
            folio="VI"
            eyebrow="Álbum de Atelier"
            title="Campañas"
            lead="Un relato ilustrado en torno al frasco: Nocturno."
          />
          <p className="act-note">
            El álbum se lee como un cuaderno de época: plancha a sangre, crédito
            y nota al margen.
          </p>
          <Campanas />
        </Act>

        <Act id="gabinete" titleId="gabinete-titulo" tone="night">
          <ActHeading
            id="gabinete-titulo"
            folio="VII"
            eyebrow="Le Cabinet"
            title="El gabinete"
            lead="Recorrido monumental por los armarios de la colección."
          />
          <p className="act-note">
            El gabinete cierra el acto público: quinientas esencias ordenadas
            por armario, con su marcador de progreso y su regreso a la
            obertura.
          </p>
          <Gabinete shop={shop} />
        </Act>
      </main>
      <MaisonFooter />
      <Expediente shop={shop} />
      <Bolsa shop={shop} />
      <Busqueda shop={shop} />
      <div className="toast-region" role="status" aria-live="polite">
        {shop.toast ? <p className="toast">{shop.toast.text}</p> : null}
      </div>
    </>
  );
}
