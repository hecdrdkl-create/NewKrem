import { MaisonFooter } from "./components/shell/MaisonFooter";
import { MaisonHeader } from "./components/shell/MaisonHeader";
import { Act, ActHeading } from "./components/ui/primitives";
import { useMaison } from "./maison/store";

/**
 * Los siete actos del recorrido más el <main id="contenido"> completan los
 * ocho ids del contrato de enlaces profundos (`SECCIONES` en store.ts).
 * El tono alterna superficie plana, pozo hundido y banda nocturna: es el
 * ritmo editorial del Déco rehecho. R2 compone cada acto sobre el arte nuevo;
 * R1 entrega el esqueleto navegable y verificado.
 */
const ACTOS = [
  {
    id: "inicio",
    folio: "I",
    eyebrow: "La Obertura",
    title: "Krem · Essentía",
    lead: "Perfumería de inspiración hondureña: archivo botánico, frasco grabado y latón.",
    note: "Tres frascos de referencia sobre su bandeja, un paisaje grabado en tinta y medio siglo de notas: la obertura abre el recorrido con el héroe votado en R0.",
    tone: "plain",
    level: 1,
    large: true,
  },
  {
    id: "colecciones",
    folio: "II",
    eyebrow: "Tres Palcos",
    title: "Colecciones por carácter",
    lead: "Él, Ella y Unisex: tres temperamentos de una misma mano.",
    note: "Cada palco reúne sus familias y sus acuerdos; el carácter abre la puerta, no el género de quien lo lleva.",
    tone: "sunken",
    level: 2,
    large: false,
  },
  {
    id: "galeria",
    folio: "III",
    eyebrow: "Galería de Escenas",
    title: "El cuaderno de escenas",
    lead: "Planchas de campaña y láminas de referencia, leídas despacio.",
    note: "El cuaderno conserva cada plancha con su crédito y su proporción original: nada se recorta para caber.",
    tone: "plain",
    level: 2,
    large: false,
  },
  {
    id: "oraculo",
    folio: "IV",
    eyebrow: "Consejero de Autor",
    title: "El Oráculo",
    lead: "Describe un recuerdo; el oráculo devuelve una familia y una esencia.",
    note: "El consejero trabaja sobre las notas del catálogo: ninguna recomendación inventa ingredientes que la maison no tenga fichados.",
    tone: "sunken",
    level: 2,
    large: false,
  },
  {
    id: "vitrina",
    folio: "V",
    eyebrow: "Le Catalogue",
    title: "La vitrina de la maison",
    lead: "Quinientas esencias con nombre propio, filtradas por familia, ocasión y carácter.",
    note: "Cada expediente despliega su pirámide en tres registros y sus dos presentaciones únicas: 50 ml y 100 ml.",
    tone: "plain",
    level: 2,
    large: false,
  },
  {
    id: "campanas",
    folio: "VI",
    eyebrow: "Álbum de Atelier",
    title: "Campañas",
    lead: "Cuatro relatos ilustrados en torno al frasco.",
    note: "El álbum se lee como un cuaderno de época: plancha, crédito y nota al margen.",
    tone: "sunken",
    level: 2,
    large: false,
  },
  {
    id: "gabinete",
    folio: "VII",
    eyebrow: "Le Cabinet",
    title: "El gabinete",
    lead: "Recorrido monumental por los armarios de la colección.",
    note: "El gabinete cierra el acto público: quinientas esencias ordenadas por armario, con su marcador de progreso y su regreso a la obertura.",
    tone: "night",
    level: 2,
    large: false,
  },
] as const;

export default function App() {
  const shop = useMaison();
  return (
    <>
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>
      <MaisonHeader shop={shop} />
      <main id="contenido">
        {ACTOS.map((acto) => (
          <Act key={acto.id} id={acto.id} tone={acto.tone} titleId={`${acto.id}-titulo`}>
            <ActHeading
              id={`${acto.id}-titulo`}
              folio={acto.folio}
              eyebrow={acto.eyebrow}
              title={acto.title}
              lead={acto.lead}
              level={acto.level}
              large={acto.large}
            />
            <p className="act-note">{acto.note}</p>
          </Act>
        ))}
      </main>
      <MaisonFooter />
      <div className="toast-region" role="status" aria-live="polite">
        {shop.toast ? <p className="toast">{shop.toast.text}</p> : null}
      </div>
    </>
  );
}
