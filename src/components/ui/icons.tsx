import type { ReactElement } from "react";

/**
 * Iconografía del rediseño: trazo fino de 1,5 sobre retícula de 24, en
 * `currentColor` para heredar tinta o latón del contexto. Decorativa siempre
 * (`aria-hidden`): el nombre accesible vive en el `aria-label` del control.
 */
export type IconName =
  | "sun"
  | "moon"
  | "sparkle"
  | "arrow"
  | "bag"
  | "search"
  | "close"
  | "heart";

const TRAZOS: Record<IconName, ReactElement> = {
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" />
    </>
  ),
  moon: <path d="M20.5 13.2A8.5 8.5 0 1 1 10.8 3.5a7 7 0 0 0 9.7 9.7Z" />,
  sparkle: <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9Z" />,
  arrow: (
    <>
      <path d="M4 12h15" />
      <path d="M13 6l6 6-6 6" />
    </>
  ),
  bag: (
    <>
      <path d="M6 8h12l-1.1 12H7.1L6 8Z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6" />
      <path d="M20 20l-4.2-4.2" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6L6 18" />,
  heart: (
    <path d="M12 20s-7-4.4-7-9.4A4 4 0 0 1 12 7.4a4 4 0 0 1 7 3.2C19 15.6 12 20 12 20Z" />
  ),
};

export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {TRAZOS[name]}
    </svg>
  );
}
