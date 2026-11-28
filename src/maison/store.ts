import { useCallback, useEffect, useState } from "react";
import {
  PERFUMES,
  type CategoryId,
  type GenderId,
  type Perfume,
  type PresentationId,
} from "../data/catalog";
import type { CartItem } from "../utils/orderSummary";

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

export function useMaison() {
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    try {
      return localStorage.getItem("krem_theme") === "dark" ? "dark" : "light";
    } catch {
      return "light";
    }
  });
  const [christmas, setChristmas] = useState(initialSeason);
  const [panel, setPanel] = useState<Panel>(null);
  const [product, setProduct] = useState(PERFUMES[0]);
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
  const [catalogRequest, setCatalogRequest] = useState<{
    gender?: GenderId;
    brand?: string;
    category?: CategoryId;
    occasion?: string;
    family?: string;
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
    extra?: { category?: CategoryId; occasion?: string; family?: string },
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
