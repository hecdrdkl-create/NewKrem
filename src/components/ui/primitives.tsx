// ============================================================================
// KREM · ESSENTÍA — PRIMITIVAS DE MARCA Y ETIQUETADO
// Movidas desde `src/maison/UI.tsx` en FASE 3 sin alterar un solo atributo:
// `className`, jerarquía de nodos, `aria-*` y comportamiento de `goTo` son byte
// a byte los originales, de modo que el DOM pintado no cambia y cualquier diff
// es puramente de ruta. Lo que quedó en `maison/UI.tsx` es estado (diálogos y
// revelados), no presentación.
// ============================================================================

import type { ReactNode } from "react";
import { Monogram } from "./icons";

export function Wordmark({ small = false }: { small?: boolean }) {
  return (
    <span className={"wordmark" + (small ? " wordmark-small" : "")}>
      <Monogram />
      <span>
        <span className="wordmark-name">
          Krem <b>·</b> Essentía
        </span>
        <span className="wordmark-caption">Perfumería exclusiva</span>
      </span>
    </span>
  );
}

export function Eyebrow({
  children,
  light = false,
}: {
  children: ReactNode;
  light?: boolean;
}) {
  return (
    <div className={"eyebrow" + (light ? " eyebrow-light" : "")}>
      <span className="rule-diamond" aria-hidden="true" />
      {children}
    </div>
  );
}

export const genderLabel = {
  el: "Para él",
  ella: "Para ella",
  unisex: "Unisex",
};
export const categoryLabel = {
  disenador: "Diseñador",
  arabe: "Árabe",
  nicho: "Nicho",
  celebridad: "Celebridad",
};
export const two = (value: number) => String(value).padStart(2, "0");
export const goTo = (id: string) =>
  document
    .getElementById(id)
    ?.scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
      block: "start",
    });
