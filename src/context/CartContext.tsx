'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { CartItem, Product } from '@/types';

const STORAGE_KEY = 'ecowatshap_carts_v1';

type CartMap = Record<string, CartItem[]>;

interface CartContextValue {
  isHydrated: boolean;
  getCartItems: (shopSlug: string) => CartItem[];
  getCartCount: (shopSlug: string) => number;
  getCartTotal: (shopSlug: string) => number;
  getProductQuantity: (shopSlug: string, productId: string) => number;
  addToCart: (shopSlug: string, product: Product) => void;
  updateQuantity: (shopSlug: string, productId: string, delta: number) => void;
  removeFromCart: (shopSlug: string, productId: string) => void;
  clearCart: (shopSlug: string) => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [carts, setCarts] = useState<CartMap>({});
  const [isHydrated, setIsHydrated] = useState(false);

  // Chargement initial depuis localStorage côté client
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartMap;
        if (parsed && typeof parsed === 'object') {
          setCarts(parsed);
        }
      }
    } catch {
      // Ignore les erreurs de stockage corrompu
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // Sauvegarde automatique dans localStorage à chaque modification
  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(carts));
    } catch {
      // Ignore les erreurs de quota localStorage
    }
  }, [carts, isHydrated]);

  const getCartItems = useCallback(
    (shopSlug: string): CartItem[] => carts[shopSlug] ?? [],
    [carts]
  );

  const getCartCount = useCallback(
    (shopSlug: string): number =>
      (carts[shopSlug] ?? []).reduce((sum, item) => sum + item.quantity, 0),
    [carts]
  );

  const getCartTotal = useCallback(
    (shopSlug: string): number =>
      (carts[shopSlug] ?? []).reduce(
        (sum, item) => sum + item.product.price * item.quantity,
        0
      ),
    [carts]
  );

  const getProductQuantity = useCallback(
    (shopSlug: string, productId: string): number => {
      const found = (carts[shopSlug] ?? []).find(
        (item) => item.product.id === productId
      );
      return found ? found.quantity : 0;
    },
    [carts]
  );

  const addToCart = useCallback((shopSlug: string, product: Product) => {
    if (!product.inStock) return;
    setCarts((prev) => {
      const current = prev[shopSlug] ?? [];
      const existingIndex = current.findIndex(
        (item) => item.product.id === product.id
      );

      if (existingIndex >= 0) {
        const updated = [...current];
        updated[existingIndex] = {
          ...updated[existingIndex],
          product,
          quantity: updated[existingIndex].quantity + 1,
        };
        return { ...prev, [shopSlug]: updated };
      }

      return {
        ...prev,
        [shopSlug]: [...current, { product, quantity: 1 }],
      };
    });
  }, []);

  const updateQuantity = useCallback(
    (shopSlug: string, productId: string, delta: number) => {
      setCarts((prev) => {
        const current = prev[shopSlug] ?? [];
        const updated = current
          .map((item) =>
            item.product.id === productId
              ? { ...item, quantity: item.quantity + delta }
              : item
          )
          .filter((item) => item.quantity > 0);

        return { ...prev, [shopSlug]: updated };
      });
    },
    []
  );

  const removeFromCart = useCallback((shopSlug: string, productId: string) => {
    setCarts((prev) => {
      const current = prev[shopSlug] ?? [];
      return {
        ...prev,
        [shopSlug]: current.filter((item) => item.product.id !== productId),
      };
    });
  }, []);

  const clearCart = useCallback((shopSlug: string) => {
    setCarts((prev) => {
      const next = { ...prev };
      delete next[shopSlug];
      return next;
    });
  }, []);

  return (
    <CartContext.Provider
      value={{
        isHydrated,
        getCartItems,
        getCartCount,
        getCartTotal,
        getProductQuantity,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart doit être utilisé à l’intérieur de CartProvider');
  }
  return ctx;
}
