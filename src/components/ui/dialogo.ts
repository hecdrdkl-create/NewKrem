import { useEffect, useRef } from "react";

/**
 * Abre y cierra un <dialog> nativo de forma imperativa: `showModal()` regala
 * la capa superior (sin un solo z-index), el bloqueo de scroll y el foco
 * inicial. Este hook solo mantiene el atributo `open` alineado con el estado
 * del panel.
 *
 * El cierre con Escape lo decide cada dialog en su `onCancel`, igual que en el
 * navegador. Deliberadamente NO se escucha el evento `close`: también se
 * dispara en el cierre programado, y reaccionar a él pisaría el panel que se
 * está abriendo en el mismo commit (un dialog que releva a otro).
 */
export function useDialogo(abierto: boolean) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (abierto && !d.open) d.showModal();
    if (!abierto && d.open) d.close();
  }, [abierto]);

  return ref;
}
