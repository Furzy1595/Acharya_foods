// The shopping cart: which products and how many. It is kept in the browser (localStorage),
// so it survives a reload or coming back tomorrow. Nothing is sent anywhere until the
// visitor places the order on the cart page.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { findProduct, type Product } from '../content';

const KEY = 'acharya-cart-v1';
export const MAX_QTY = 50;

export interface CartLine {
  product: Product;
  qty: number;
}

interface Cart {
  lines: CartLine[];
  count: number;
  subtotal: number;
  /** True once the saved cart has been read (after the page has loaded). */
  ready: boolean;
  add: (slug: string, qty?: number) => void;
  setQty: (slug: string, qty: number) => void;
  remove: (slug: string) => void;
  clear: () => void;
}

const CartContext = createContext<Cart | null>(null);

function read(): Record<string, number> {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Record<string, unknown>;
    const out: Record<string, number> = {};
    for (const [slug, n] of Object.entries(raw)) {
      const qty = Math.floor(Number(n));
      if (findProduct(slug) && qty > 0) out[slug] = Math.min(qty, MAX_QTY);
    }
    return out;
  } catch {
    return {};
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Record<string, number>>({});
  const [ready, setReady] = useState(false);

  // Read the saved cart only in the browser, after the page is shown (the built HTML has an empty cart).
  useEffect(() => {
    setItems(read());
    setReady(true);
    const onStorage = (e: StorageEvent) => e.key === KEY && setItems(read());
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {
      /* private mode: the cart still works until the tab closes */
    }
  }, [items, ready]);

  const setQty = useCallback((slug: string, qty: number) => {
    setItems((now) => {
      const next = { ...now };
      const n = Math.min(Math.max(0, Math.floor(qty)), MAX_QTY);
      if (n === 0) delete next[slug];
      else next[slug] = n;
      return next;
    });
  }, []);

  const value = useMemo<Cart>(() => {
    const lines = Object.entries(items)
      .map(([slug, qty]) => ({ product: findProduct(slug)!, qty }))
      .filter((l) => l.product);
    return {
      lines,
      count: lines.reduce((n, l) => n + l.qty, 0),
      subtotal: lines.reduce((n, l) => n + (l.product.price ?? 0) * l.qty, 0),
      ready,
      add: (slug, qty = 1) => setItems((now) => ({ ...now, [slug]: Math.min((now[slug] ?? 0) + qty, MAX_QTY) })),
      setQty,
      remove: (slug) => setQty(slug, 0),
      clear: () => setItems({}),
    };
  }, [items, ready, setQty]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): Cart {
  const cart = useContext(CartContext);
  if (!cart) throw new Error('useCart needs <CartProvider>');
  return cart;
}

/** Products that can be bought online need a price. */
export const canBuy = (p: Product) => typeof p.price === 'number' && p.price > 0;
