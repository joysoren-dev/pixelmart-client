"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { Toaster } from "sonner";
import type { ProductItem } from "@/lib/api";

export type ThemeMode = "light" | "dark";

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  thumbnail?: string;
  quantity: number;
}

interface AppContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  setThemeMode: (mode: ThemeMode) => void;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  addToCart: (product: ProductItem, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
}

const THEME_KEY = "pixelmart_theme";
const CART_KEY = "pixelmart_cart";

const AppContext = createContext<AppContextValue | null>(null);

function applyTheme(mode: ThemeMode) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (mode === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
  root.dataset.theme = mode;
}

export function AppProviders({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [cart, setCart] = useState<CartItem[]>([]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const savedTheme =
        (localStorage.getItem(THEME_KEY) as ThemeMode) || "light";
      const nextTheme: ThemeMode = savedTheme === "dark" ? "dark" : "light";
      setTheme(nextTheme);
      applyTheme(nextTheme);

      try {
        const rawCart = localStorage.getItem(CART_KEY);
        if (rawCart) {
          const parsed = JSON.parse(rawCart);
          if (Array.isArray(parsed)) {
            setCart(parsed);
          }
        }
      } catch {
        // ignore malformed cart storage
      }
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setTheme(mode);
    applyTheme(mode);
    try {
      localStorage.setItem(THEME_KEY, mode);
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeMode(theme === "dark" ? "light" : "dark");
  }, [theme, setThemeMode]);

  const persistCart = useCallback((next: CartItem[]) => {
    setCart(next);
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }, []);

  const addToCart = useCallback(
    (product: ProductItem, quantity = 1) => {
      const unitPrice = Number(product.discountPrice ?? product.price) || 0;
      const existing = cart.find((item) => item.productId === product._id);
      if (existing) {
        const next = cart.map((item) =>
          item.productId === product._id
            ? { ...item, quantity: item.quantity + quantity }
            : item,
        );
        persistCart(next);
      } else {
        persistCart([
          ...cart,
          {
            productId: product._id,
            name: product.name,
            price: unitPrice,
            thumbnail: product.thumbnail,
            quantity,
          },
        ]);
      }
    },
    [cart, persistCart],
  );

  const removeFromCart = useCallback(
    (productId: string) => {
      persistCart(cart.filter((item) => item.productId !== productId));
    },
    [cart, persistCart],
  );

  const clearCart = useCallback(() => {
    persistCart([]);
  }, [persistCart]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      theme,
      toggleTheme,
      setThemeMode,
      cart,
      cartCount,
      cartSubtotal,
      addToCart,
      removeFromCart,
      clearCart,
    }),
    [
      theme,
      toggleTheme,
      setThemeMode,
      cart,
      cartCount,
      cartSubtotal,
      addToCart,
      removeFromCart,
      clearCart,
    ],
  );

  return (
    <AppContext.Provider value={value}>
      {children}
      <Toaster
        position="top-right"
        richColors
        theme={theme === "dark" ? "dark" : "light"}
      />
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used within AppProviders");
  }
  return ctx;
}
