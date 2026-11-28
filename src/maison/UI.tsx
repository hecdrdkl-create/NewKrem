import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

const paths = {
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 5 5" />
    </>
  ),
  bag: (
    <>
      <path d="m5 7.5-1 13h16l-1-13z" />
      <path d="M8.5 9V6a3.5 3.5 0 0 1 7 0v3" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2" />
    </>
  ),
  moon: <path d="M19.8 15A8.6 8.6 0 0 1 9 4.2 8.8 8.8 0 1 0 19.8 15Z" />,
  arrow: <path d="M3 12h17m-6-6 6 6-6 6" />,
  diagonal: <path d="M5 19 19 5M6 5h13v13" />,
  down: <path d="M12 3v17m-6-6 6 6 6-6" />,
  prev: <path d="m14.5 5-7 7 7 7" />,
  next: <path d="m9.5 5 7 7-7 7" />,
  chevron: <path d="m6 9 6 6 6-6" />,
  heart: (
    <path d="M20.5 5.5c-2-2-5.6-1.5-8.5 1.4-2.9-2.9-6.5-3.4-8.5-1.4C.2 9 3.3 13.4 6.4 16.3L12 21l5.6-4.7c3.1-2.9 6.2-7.3 2.9-10.8Z" />
  ),
  close: <path d="m6 6 12 12M18 6 6 18" />,
  sparkle: (
    <>
      <path d="m11 2 2.1 6.9L20 11l-6.9 2.1L11 20l-2.1-6.9L2 11l6.9-2.1Z" />
      <path d="m19 1 .9 2.1L22 4l-2.1.9L19 7l-.9-2.1L16 4l2.1-.9Z" />
    </>
  ),
  menu: <path d="M3 7h18M3 16h18" />,
  minus: <path d="M5 12h14" />,
  plus: <path d="M5 12h14M12 5v14" />,
  check: <path d="m4 12 5 5L20 6" />,
  remove: (
    <>
      <path d="M4 6h16M9 6V3h6v3M6 7l1 14h10l1-14M10 10v7m4-7v7" />
    </>
  ),
  book: (
    <>
      <path d="M3 4c3-1 6 0 9 2 3-2 6-3 9-2v15c-3-1-6 0-9 2-3-2-6-3-9-2zm9 2v15" />
    </>
  ),

  play: <path d="m8 4 11 8-11 8Z" />,
  pause: <path d="M8 5v14M16 5v14" />,
  pin: (
    <>
      <path d="M19 9c0 5-7 12-7 12S5 14 5 9a7 7 0 1 1 14 0Z" />
      <circle cx="12" cy="8.5" r="2.3" />
    </>
  ),
  feather: (
    <>
      <path d="M4 21 18 5M7 17C1 10 11 0 22 2c1 11-7 21-15 15Z" />
      <path d="M9 15h6m-2-5h5" />
    </>
  ),
};

export type IconName = keyof typeof paths;
export function Icon({
  name,
  size = 19,
  filled = false,
  className = "",
}: {
  name: IconName;
  size?: number;
  filled?: boolean;
  className?: string;
}) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.45"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

export function Monogram({ size = 39 }: { size?: number }) {
  return (
    <svg
      className="monogram"
      width={size}
      height={size * 1.14}
      viewBox="0 0 44 50"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M22 1 42 25 22 49 2 25Z"
        stroke="currentColor"
        strokeWidth=".95"
      />
      <path
        d="M22 6 37.5 25 22 44 6.5 25Z"
        stroke="currentColor"
        strokeWidth=".45"
      />
      <path
        d="M13 15h8m-4 0v20m-4 0h8m-4-9 12-11m-6 0h9m-10 7 10 13m-6 0h9"
        stroke="currentColor"
        strokeWidth="1.3"
      />
      <path
        d="M23 19v12m0-12h7m-7 6h5m-5 6h7"
        stroke="currentColor"
        strokeWidth=".8"
      />
    </svg>
  );
}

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

export function Modal({
  children,
  title,
  onClose,
  drawer = false,
  wide = false,
  className = "",
}: {
  children: ReactNode;
  title: string;
  onClose: () => void;
  drawer?: boolean;
  wide?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [closing, setClosing] = useState(false);
  const timer = useRef(0);
  const close = useCallback(() => {
    if (timer.current) return;
    setClosing(true);
    timer.current = window.setTimeout(
      onClose,
      matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 230,
    );
  }, [onClose]);

  useEffect(() => {
    const dialog = ref.current;
    const trigger = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.classList.add("ke-dialog-open");
    document.body.style.overflow = "hidden";
    dialog?.showModal();
    const focusTarget = dialog?.querySelector<HTMLElement>("[data-autofocus]");
    focusTarget?.focus({ preventScroll: true });
    return () => {
      clearTimeout(timer.current);
      dialog?.close();
      document.body.classList.remove("ke-dialog-open");
      document.body.style.overflow = overflow;
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    };
  }, []);

  return createPortal(
    <dialog
      ref={ref}
      aria-label={title}
      className={`maison-dialog ${drawer ? "is-drawer" : ""} ${wide ? "is-wide" : ""} ${closing ? "is-closing" : ""} ${className}`}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target !== ref.current) return;
        const bounds = ref.current.getBoundingClientRect();
        if (
          e.clientX < bounds.left ||
          e.clientX > bounds.right ||
          e.clientY < bounds.top ||
          e.clientY > bounds.bottom
        )
          close();
      }}
    >
      <div className="dialog-inner">
        <div className="dialog-topline">
          <span className="tiny-label">Krem · Essentía</span>
          <button
            className="icon-button"
            aria-label="Cerrar ventana"
            onClick={close}
          >
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </dialog>,
    document.body,
  );
}

export function useReveals() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("has-entered");
            observer.unobserve(entry.target);
          }
        }),
      { threshold: 0.07 },
    );
    document
      .querySelectorAll("[data-reveal]")
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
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
