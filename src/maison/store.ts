import { useCallback, useEffect, useState } from "react";
import {
  PERFUMES,
  type CategoryId,
  type GenderId,
  type Perfume,
  type PresentationId,
} from "../data/catalog";
import type { CartItem } from "../utils/orderSummary";

/**
 * Fragancia con la que arranca el expediente. `PERFUMES` es el catálogo
 * expandido (500 entradas, las 24 firmadas primero) y nunca está vacío; la
 * guarda existe solo para que el tipo no dependa de ese supuesto.
 */
const FIRST_PERFUME: Perfume = (() => {
  const [first] = PERFUMES;
  if (!first) throw new Error("PERFUMES no puede estar vacío");
  return first;
})();

export type Panel =
  | "search"
  | "cart"
  | "product"
  | "oracle"
  | "menu"
  | "program"
  | null;
type SavedRow = {
  perfumeId: string;
  presentation: PresentationId;
  quantity: number;
};

function read<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) || "null") ?? fallback;
  } catch {
    return fallback;
  }
}
function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* La sesión permanece operativa sin almacenamiento local. */
  }
}

function initialSeason() {
  const season = new URLSearchParams(location.search).get("temporada");
  if (season === "navidad" || season === "off") return season === "navidad";
  const day = new Date();
  return (
    day.getMonth() === 11 ||
    (day.getMonth() === 10 && day.getDate() >= 15) ||
    (day.getMonth() === 0 && day.getDate() <= 12)
  );
}

/* ── Enlaces profundos por parámetros de consulta (?seccion= & ?fragancia=) ──
   Convivir con `?temporada=` es parte del contrato: toda escritura pasa por
   `fijarParametros`, que parte de la URL viva y solo toca su propia clave, así
   que ningún parámetro ajeno se pierde jamás. */

/** Ids de sección que un enlace profundo puede nombrar (existen en el DOM). */
export const SECCIONES = [
  "inicio",
  "colecciones",
  "galeria",
  "oraculo",
  "vitrina",
  "campanas",
  "gabinete",
  "contenido",
] as const;
export type SeccionId = (typeof SECCIONES)[number];

function esSeccion(valor: string | null): valor is SeccionId {
  return valor !== null && (SECCIONES as readonly string[]).includes(valor);
}

/** La fragancia nombrada por la URL, si existe en el catálogo; si no, nada. */
function fraganciaInicial(): Perfume | null {
  const id = new URLSearchParams(location.search).get("fragancia");
  return (id && PERFUMES.find((p) => p.id === id)) || null;
}

/**
 * Escribe o borra parámetros conservando todos los demás (`temporada`
 * incluido) y sin añadir entradas al historial: un enlace profundo se
 * comparte, no se navega.
 */
function fijarParametros(cambios: Record<string, string | null>) {
  const url = new URL(location.href);
  for (const [clave, valor] of Object.entries(cambios)) {
    if (valor === null) url.searchParams.delete(clave);
    else url.searchParams.set(clave, valor);
  }
  history.replaceState(null, "", url);
}

export function useMaison() {
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    try {
      return localStorage.getItem("krem_theme") === "dark" ? "dark" : "light";
    } catch {
      return "light";
    }
  });
  const [christmas, setChristmas] = useState(initialSeason);
  // Enlace profundo: llegar con `?fragancia=<id>` abre ese expediente en el
  // primer render, de modo que el estado compartido se reproduce sin clics.
  const [panel, setPanel] = useState<Panel>(() =>
    fraganciaInicial() ? "product" : null,
  );
  const [product, setProduct] = useState<Perfume>(
    () => fraganciaInicial() ?? FIRST_PERFUME,
  );
  const [size, setSize] = useState<PresentationId>("50ml");
  const [favorites, setFavorites] = useState<string[]>(() => {
    const ids = read<unknown>("krem_favorites_v1", []);
    return Array.isArray(ids)
      ? ids.filter((id) => PERFUMES.some((p) => p.id === id))
      : [];
  });
  const [rows, setRows] = useState<SavedRow[]>(() => {
    const stored = read<unknown>("krem_cart_v1", []);
    if (!Array.isArray(stored)) return [];
    const migrate = (v: unknown): PresentationId | null => {
      if (v === "50ml" || v === "100ml") return v;
      if (v === "1oz" || v === "1.5oz") return "50ml";
      if (v === "3oz") return "100ml";
      return null;
    };
    return stored
      .map((r) => {
        if (!r || typeof r !== "object") return null;
        const row = r as { perfumeId?: string; presentation?: unknown; quantity?: number };
        const pres = migrate(row.presentation);
        if (
          !row.perfumeId ||
          !pres ||
          !PERFUMES.some((p) => p.id === row.perfumeId) ||
          !Number.isInteger(row.quantity) ||
          (row.quantity ?? 0) <= 0
        ) {
          return null;
        }
        return { perfumeId: row.perfumeId, presentation: pres, quantity: row.quantity! };
      })
      .filter((r): r is SavedRow => r !== null);
  });
  const [cartTab, setCartTab] = useState<"bag" | "favorites">("bag");
  const [toast, setToast] = useState<{ text: string; at: number } | null>(null);
  // Los filtros llevan `| undefined` explícito: con exactOptionalPropertyTypes
  // una propiedad opcional no admite que se le asigne `undefined`, y `browse()`
  // sí lo hace cuando no se pasa ese filtro. El comportamiento no cambia: quien
  // consume esto lee `catalogRequest.gender || ""`.
  const [catalogRequest, setCatalogRequest] = useState<{
    gender?: GenderId | undefined;
    brand?: string | undefined;
    category?: CategoryId | undefined;
    occasion?: string | undefined;
    family?: string | undefined;
    sequence: number;
  }>({ sequence: 0 });
  const [oracleQuery, setOracleQuery] = useState("");

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    save("krem_theme", theme);
  }, [theme]);
  useEffect(() => {
    document.documentElement.dataset.season = christmas ? "navidad" : "clasica";
  }, [christmas]);
  useEffect(() => {
    save("krem_cart_v1", JSON.stringify(rows));
  }, [rows]);
  useEffect(() => {
    save("krem_favorites_v1", JSON.stringify(favorites));
  }, [favorites]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(t);
  }, [toast]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPanel((p) => (p === "search" ? null : "search"));
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  // Llegada con `?seccion=<id>`: desplazamiento una vez montado el árbol. Si
  // además venía `?fragancia=`, el expediente ya está abierto desde el estado
  // inicial y su bloqueo de scroll cancelaría un desplazamiento suave, así que
  // en ese caso (o con movimiento reducido) el salto es instantáneo.
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const seccion = params.get("seccion");
    if (!esSeccion(seccion)) return;
    const conExpediente = params.get("fragancia") !== null;
    requestAnimationFrame(() => {
      document.getElementById(seccion)?.scrollIntoView({
        behavior:
          conExpediente ||
          matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "instant"
            : "smooth",
        block: "start",
      });
      // El hash se alinea con replaceState: no dispara `hashchange`, así que el
      // efecto de sincronización de abajo no vuelve a escribir por esto.
      const url = new URL(location.href);
      url.hash = seccion;
      history.replaceState(null, "", url);
    });
  }, []);

  // La URL refleja el expediente abierto: compartir el enlace en cualquier
  // momento reproduce lo que hay en pantalla. Al cerrar, el parámetro se
  // retira y la URL vuelve a su estado limpio.
  useEffect(() => {
    fijarParametros({ fragancia: panel === "product" ? product.id : null });
  }, [panel, product]);

  // La navegación nativa por anclas (cabecera, pie, salto de contenido) sigue
  // funcionando con hash; aquí solo se refleja en `seccion` para que la URL
  // completa sea siempre compartible.
  useEffect(() => {
    const alCambiarHash = () => {
      const id = location.hash.replace(/^#/, "");
      if (esSeccion(id)) fijarParametros({ seccion: id });
    };
    window.addEventListener("hashchange", alCambiarHash);
    return () => window.removeEventListener("hashchange", alCambiarHash);
  }, []);

  const close = useCallback(() => setPanel(null), []);
  const openProduct = (p: Perfume, s: PresentationId = "50ml") => {
    setProduct(p);
    setSize(s);
    setPanel("product");
  };
  const openCart = (tab: "bag" | "favorites" = "bag") => {
    setToast(null);
    setCartTab(tab);
    setPanel("cart");
  };
  const add = (p: Perfume, presentation: PresentationId) => {
    setRows((prev) => {
      const has = prev.some(
        (r) => r.perfumeId === p.id && r.presentation === presentation,
      );
      return has
        ? prev.map((r) =>
            r.perfumeId === p.id && r.presentation === presentation
              ? { ...r, quantity: r.quantity + 1 }
              : r,
          )
        : [...prev, { perfumeId: p.id, presentation, quantity: 1 }];
    });
    setToast({ text: `${p.name} se añadió a tu bolsa.`, at: Date.now() });
  };
  const quantity = (id: string, pres: PresentationId, delta: number) =>
    setRows((prev) =>
      prev
        .map((r) =>
          r.perfumeId === id && r.presentation === pres
            ? { ...r, quantity: r.quantity + delta }
            : r,
        )
        .filter((r) => r.quantity > 0),
    );
  const remove = (id: string, pres: PresentationId) =>
    setRows((prev) =>
      prev.filter((r) => !(r.perfumeId === id && r.presentation === pres)),
    );
  const changeSize = (id: string, from: PresentationId, to: PresentationId) => {
    if (from === to) return;
    setRows((prev) => {
      const old = prev.find(
        (r) => r.perfumeId === id && r.presentation === from,
      );
      if (!old) return prev;
      const rest = prev.filter((r) => r !== old);
      const match = rest.find(
        (r) => r.perfumeId === id && r.presentation === to,
      );
      return match
        ? rest.map((r) =>
            r === match ? { ...r, quantity: r.quantity + old.quantity } : r,
          )
        : [...rest, { ...old, presentation: to }];
    });
  };
  const favorite = (id: string) =>
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id],
    );
  const browse = (
    gender?: GenderId,
    brand?: string,
    extra?: {
      category?: CategoryId | undefined;
      occasion?: string | undefined;
      family?: string | undefined;
    },
  ) => {
    close();
    setCatalogRequest((prev) => ({
      gender,
      brand,
      category: extra?.category,
      occasion: extra?.occasion,
      family: extra?.family,
      sequence: prev.sequence + 1,
    }));
    requestAnimationFrame(() =>
      document
        .getElementById("vitrina")
        ?.scrollIntoView({
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "instant"
            : "smooth",
        }),
    );
  };
  const toggleSeason = () => {
    const url = new URL(location.href);
    url.searchParams.set("temporada", christmas ? "off" : "navidad");
    history.replaceState(null, "", url);
    setChristmas(!christmas);
  };
  const openOracle = (query = "") => {
    setOracleQuery(query);
    setPanel("oracle");
  };
  const items: CartItem[] = rows.map((r) => ({
    perfume: PERFUMES.find((p) => p.id === r.perfumeId)!,
    presentation: r.presentation,
    quantity: r.quantity,
  }));
  const count = rows.reduce((sum, r) => sum + r.quantity, 0);
  return {
    theme,
    setTheme,
    christmas,
    toggleSeason,
    panel,
    setPanel,
    close,
    product,
    openProduct,
    size,
    setSize,
    favorites,
    favorite,
    items,
    count,
    add,
    remove,
    quantity,
    changeSize,
    cartTab,
    setCartTab,
    openCart,
    toast,
    setToast,
    browse,
    catalogRequest,
    oracleQuery,
    openOracle,
  };
}

export type Maison = ReturnType<typeof useMaison>;
