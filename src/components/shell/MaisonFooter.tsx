import { Wordmark } from "../ui/primitives";

const RUTA: { id: string; label: string }[] = [
  { id: "inicio", label: "La Obertura" },
  { id: "colecciones", label: "Colecciones" },
  { id: "galeria", label: "Cuaderno de escenas" },
  { id: "oraculo", label: "El Oráculo" },
  { id: "vitrina", label: "La Vitrina" },
  { id: "campanas", label: "Campañas" },
  { id: "gabinete", label: "El Gabinete" },
];

/**
 * Pie sobre noche en ambos temas: los pares crema/noche y secundarias/noche
 * están verificados por `contrast.mjs --strict` en los dos ámbitos.
 * Los precios son regla inviolable: solo existen 50 ml y 100 ml.
 */
export function MaisonFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-grid">
          <div>
            <p className="footer-title">La maison</p>
            <p className="footer-about">
              <Wordmark /> — perfumería de inspiración hondureña. Archivo
              botánico, frasco grabado y latón: un sitio editorial para leer
              despacio.
            </p>
          </div>
          <nav aria-label="Secciones de la maison en el pie">
            <p className="footer-title">Recorrido</p>
            <ul className="footer-list">
              {RUTA.map((r) => (
                <li key={r.id}>
                  <a href={`#${r.id}`}>{r.label}</a>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <p className="footer-title">Presentaciones</p>
            <p className="footer-prices">
              <span>50 ml — L 250</span>
              <span>100 ml — L 350</span>
            </p>
          </div>
        </div>
        <p className="footer-legal">
          © 2026 Krem · Essentía · San Pedro Sula, Honduras. Sitio editorial:
          no vende en línea ni recaba datos personales.
        </p>
      </div>
    </footer>
  );
}
