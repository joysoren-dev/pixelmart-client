"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { MotionConfig } from "framer-motion";
import { Toaster, toast } from "sonner";
import type { ProductItem } from "@/lib/api";

type ThemeMode = "light" | "dark";

export interface CartEntry {
  product: ProductItem;
  quantity: number;
}

interface AppContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  cart: CartEntry[];
  addToCart: (product: ProductItem) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  cartCount: number;
}

const AppContext = createContext<AppContextValue | null>(null);

const CART_KEY = "pixelmart_cart_v1";
const THEME_KEY = "pixelmart_theme_v1";

function applyTheme(mode: ThemeMode) {
  const root = document.documentElement;
  root.dataset.theme = mode;
  root.classList.toggle("dark", mode === "dark");
  root.style.colorScheme = mode;
}

export function AppProviders({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    const savedTheme =
      (localStorage.getItem(THEME_KEY) as ThemeMode) || "light";
    setTheme(savedTheme);
    applyTheme(savedTheme);

    try {
      const savedCart = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
      if (Array.isArray(savedCart)) setCart(savedCart);
    } catch {
      setCart([]);
    }
  }, []);

  function syncCart(next: CartEntry[]) {
    setCart(next);
    localStorage.setItem(CART_KEY, JSON.stringify(next));
  }

  function toggleTheme() {
    const next: ThemeMode = theme === "light" ? "dark" : "light";
    setTheme(next);
    localStorage.setItem(THEME_KEY, next);
    applyTheme(next);
    setFlash(true);
    window.setTimeout(() => setFlash(false), 180);
  }

  function addToCart(product: ProductItem) {
    const exists = cart.some((item) => item.product._id === product._id);
    const next = exists ? cart : [...cart, { product, quantity: 1 }];
    syncCart(next);
    toast.success(
      exists ? "Already in your cart." : `${product.name} added to cart.`,
      { id: `cart-${product._id}` },
    );
  }

  function removeFromCart(productId: string) {
    const next = cart.filter((item) => item.product._id !== productId);
    syncCart(next);
    toast.success("Removed from cart.", { id: `cart-remove-${productId}` });
  }

  function clearCart() {
    syncCart([]);
  }

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  );

  return (
    <MotionConfig reducedMotion="user">
      <AppContext.Provider
        value={{
          theme,
          toggleTheme,
          cart,
          addToCart,
          removeFromCart,
          clearCart,
          cartCount,
        }}
      >
        {flash && (
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[100] bg-indigo-500/10 transition-opacity duration-150"
          />
        )}
        {children}
        <Toaster richColors position="top-right" closeButton />
      </AppContext.Provider>
    </MotionConfig>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProviders");
  return ctx;
}
