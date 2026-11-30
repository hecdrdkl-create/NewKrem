import type { ReactNode } from "react";

/**
 * Primitivas editoriales del rediseño R1.
 * Solo estructura y clases: el aspecto vive en base.css/shell.css y los
 * valores en src/design/. Ninguna primitiva declara color ni z-index.
 */

export function Wordmark() {
  return (
    <span className="wordmark">
      Krem <em>·</em> Essentía
    </span>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="act-eyebrow">{children}</p>;
}

/**
 * Cabecera de acto: folio en Tenor, ceja en Jost mayúsculas, titular en
 * Cormorant y entradilla en cursiva. `level` permite que la obertura lleve
 * el único h1 de la página sin duplicar la pieza.
 */
export function ActHeading({
  id,
  folio,
  eyebrow,
  title,
  lead,
  level = 2,
  large = false,
}: {
  id: string;
  folio: string;
  eyebrow: string;
  title: string;
  lead?: string;
  level?: 1 | 2;
  large?: boolean;
}) {
  const Titular = level === 1 ? "h1" : "h2";
  return (
    <header className="act-heading">
      <p className="act-folio" aria-hidden="true">
        Acto {folio}
      </p>
      <Eyebrow>{eyebrow}</Eyebrow>
      <Titular id={id} className={large ? "act-title act-title--lg" : "act-title"}>
        {title}
      </Titular>
      {lead ? <p className="act-lead">{lead}</p> : null}
    </header>
  );
}

/**
 * Sección-acto con su id del contrato de enlaces profundos y uno de los
 * tres tonos de superficie del ritmo editorial.
 */
export function Act({
  id,
  titleId,
  tone = "plain",
  children,
}: {
  id: string;
  titleId: string;
  tone?: "plain" | "sunken" | "night";
  children: ReactNode;
}) {
  const clase = tone === "plain" ? "act" : `act act--${tone}`;
  return (
    <section id={id} className={clase} aria-labelledby={titleId}>
      <div className="act-shell">{children}</div>
    </section>
  );
}
