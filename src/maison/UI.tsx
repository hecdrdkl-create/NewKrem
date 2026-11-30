import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Icon } from "../components/ui/icons";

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
