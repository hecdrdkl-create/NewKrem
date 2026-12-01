import { PERFUMES, type GenderId } from "../../data/catalog";
import type { Maison } from "../../maison/store";
import { Icon } from "../ui/icons";

/**
 * Los tres palcos del Acto II. El carácter abre la puerta, no el género de
 * quien lo lleva: cada palco filtra la vitrina completa (store.browse) y
 * declara cuántas esencias reúne hoy el catálogo.
 */
const PALCOS: { id: GenderId; nombre: string; nota: string }[] = [
  {
    id: "el",
    nombre: "Él",
    nota: "Maderas, resinas y fougère de arista viva.",
  },
  {
    id: "ella",
    nombre: "Ella",
    nota: "Flor blanca, polvo de iris y fondo solar.",
  },
  {
    id: "unisex",
    nombre: "Unisex",
    nota: "Verde, ámbar y mineral: carácter antes que género.",
  },
];

export function Colecciones({ shop }: { shop: Maison }) {
  return (
    <div className="palcos">
      {PALCOS.map((palco) => {
        const cuantas = PERFUMES.filter((p) => p.gender === palco.id).length;
        return (
          <button
            type="button"
            key={palco.id}
            className="palco reveal"
            onClick={() => shop.browse(palco.id)}
            aria-label={`Ver el palco ${palco.nombre} en la vitrina: ${cuantas} esencias`}
          >
            <span className="palco-num" aria-hidden="true">
              {String(cuantas).padStart(3, "0")} esencias
            </span>
            <span className="palco-nombre">{palco.nombre}</span>
            <span className="palco-nota">{palco.nota}</span>
            <span className="palco-irma">
              Entrar al palco
              <Icon name="arrow" size={15} />
            </span>
          </button>
        );
      })}
    </div>
  );
}
