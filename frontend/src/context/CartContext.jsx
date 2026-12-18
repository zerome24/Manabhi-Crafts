import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { PRODUCTS, formatProductPrice } from "../data/products";
import { isApiConfigured } from "../services/apiClient";
import { fetchProducts } from "../services/catalogueService";

const STORAGE_KEY = "manabhi_crafts_cart_v1";
const MIN_QTY = 1;
const MAX_QTY = 99;

const CartContext = createContext(null);

function sanitizeQuantity(value) {
  const num = Math.floor(Number(value));
  if (!Number.isFinite(num) || num < MIN_QTY) return MIN_QTY;
  if (num > MAX_QTY) return MAX_QTY;
  return num;
}

function readInitialCart() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter((item) => item && typeof item.id === "string" && item.name)
      .map((item) => {
        const catalogueMatch = PRODUCTS.find((p) => p.id === item.id);
        const rawPrice =
          catalogueMatch !== undefined ? catalogueMatch.price : item.price;
        const validPrice =
          typeof rawPrice === "number" &&
          Number.isFinite(rawPrice) &&
          rawPrice >= 0
            ? rawPrice
            : null;

        return {
          id: item.id,
          slug: item.slug || catalogueMatch?.slug || item.id,
          name: catalogueMatch?.name || String(item.name),
          categoryLabel:
            catalogueMatch?.categoryLabel || String(item.categoryLabel || ""),
          image: catalogueMatch?.image || String(item.image || ""),
          price: validPrice,
          quantity: sanitizeQuantity(item.quantity),
        };
      });
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readInitialCart);
  const [lastAddedProduct, setLastAddedProduct] = useState(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors in restricted browsing contexts
    }
  }, [items]);

  // Keep persisted cart item prices & details synchronized with authoritative backend data
  useEffect(() => {
    if (!isApiConfigured()) return undefined;
    let active = true;
    fetchProducts()
      .then((res) => {
        if (!active || res?.source !== "api" || !Array.isArray(res.items)) return;
        const bySlug = new Map(res.items.map((p) => [p.slug || p.id, p]));
        setItems((prev) =>
          prev.map((item) => {
            const match = bySlug.get(item.slug || item.id);
            if (!match) return item;
            return {
              ...item,
              name: match.name,
              categoryLabel: match.categoryLabel,
              image: match.image,
              price:
                typeof match.price === "number" &&
                Number.isFinite(match.price) &&
                match.price >= 0
                  ? match.price
                  : null,
            };
          })
        );
      })
      .catch(() => {
        // Keep existing persisted cart state if API is temporarily unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  const addItem = (product, quantity = 1) => {
    if (!product?.id) return;
    const safeQuantity = sanitizeQuantity(quantity);
    const validPrice =
      typeof product.price === "number" &&
      Number.isFinite(product.price) &&
      product.price >= 0
        ? product.price
        : null;

    setItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id
            ? {
                ...item,
                quantity: sanitizeQuantity(item.quantity + safeQuantity),
              }
            : item
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          slug: product.slug || product.id,
          name: product.name,
          categoryLabel: product.categoryLabel,
          image: product.image,
          price: validPrice,
          quantity: safeQuantity,
        },
      ];
    });
    setLastAddedProduct(product);
  };

  const removeItem = (productId) => {
    setItems((prev) => prev.filter((item) => item.id !== productId));
  };

  const updateQuantity = (productId, nextQuantity) => {
    const parsed = Number(nextQuantity);
    if (!Number.isFinite(parsed)) return;
    const integerQty = Math.floor(parsed);
    if (integerQty < MIN_QTY) {
      removeItem(productId);
      return;
    }
    const clamped = Math.min(MAX_QTY, integerQty);
    setItems((prev) =>
      prev.map((item) =>
        item.id === productId ? { ...item, quantity: clamped } : item
      )
    );
  };

  const clearCart = () => setItems([]);

  const dismissNotification = () => setLastAddedProduct(null);

  const summary = useMemo(() => {
    const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const hasUnpricedItems = items.some(
      (item) => typeof item.price !== "number" || !Number.isFinite(item.price)
    );
    const allItemsPriced = items.length > 0 && !hasUnpricedItems;
    const numericSubtotal = allItemsPriced
      ? items.reduce((sum, item) => sum + item.price * item.quantity, 0)
      : null;

    return {
      totalCount,
      hasUnpricedItems,
      allItemsPriced,
      numericSubtotal,
    };
  }, [items]);

  const buildWhatsAppSummaryText = () => {
    if (items.length === 0) {
      return "Hello Manabhi Crafts! I would love to enquire about a handmade piece.";
    }
    const lines = items.map(
      (item, index) =>
        `${index + 1}. ${item.name} × ${item.quantity} (${formatProductPrice(item.price)})`
    );
    return `Hello Manabhi Crafts! I would love to enquire about these handmade items:\n${lines.join("\n")}`;
  };

  return (
    <CartContext.Provider
      value={{
        items,
        totalCount: summary.totalCount,
        hasUnpricedItems: summary.hasUnpricedItems,
        allItemsPriced: summary.allItemsPriced,
        numericSubtotal: summary.numericSubtotal,
        lastAddedProduct,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        dismissNotification,
        buildWhatsAppSummaryText,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
