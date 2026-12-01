import { useEffect, useState } from "react";

/**
 * Riel de progreso: una guía vertical de latón al costado derecho con los siete
 * folios del recorrido y una marca que baja con el scroll. Es información, no
 * adorno: cada folio es un ancla al acto y la marca dice cuánto falta. La
 * marca se mueve por `top` sin transición cuando el gate de movimiento está
 * cerrado (ver motion.css).
 */
const FOLIOS: { id: string; romano: string; rotulo: string }[] = [
  { id: "inicio", romano: "I", rotulo: "Acto I · La Obertura" },
  { id: "colecciones", romano: "II", rotulo: "Acto II · Tres Palcos" },
  { id: "galeria", romano: "III", rotulo: "Acto III · Cuaderno de escenas" },
  { id: "oraculo", romano: "IV", rotulo: "Acto IV · El Oráculo" },
  { id: "vitrina", romano: "V", rotulo: "Acto V · La vitrina" },
  { id: "campanas", romano: "VI", rotulo: "Acto VI · Álbum de atelier" },
  { id: "gabinete", romano: "VII", rotulo: "Acto VII · El gabinete" },
];

export function RielProgreso() {
  const [progreso, setProgreso] = useState(0);
  useEffect(() => {
    let raf = 0;
    const medir = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max =
          document.documentElement.scrollHeight - window.innerHeight;
        setProgreso(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
      });
    };
    medir();
    window.addEventListener("scroll", medir, { passive: true });
    window.addEventListener("resize", medir);
    return () => {
      window.removeEventListener("scroll", medir);
      window.removeEventListener("resize", medir);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <nav className="riel" aria-label="Progreso del recorrido">
      <span className="riel-linea" aria-hidden="true">
        <span className="riel-marca" style={{ top: `${(progreso * 100).toFixed(2)}%` }} />
      </span>
      <ul>
        {FOLIOS.map((f) => (
          <li key={f.id}>
            <a href={`#${f.id}`} aria-label={f.rotulo}>
              {f.romano}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
