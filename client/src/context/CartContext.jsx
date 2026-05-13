// Language: JavaScript JSX. Frameworks/Libraries: React Context, localStorage cart state.

import React, { createContext, useContext, useMemo, useState } from "react";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem("shoes_store_cart");
    return saved ? JSON.parse(saved) : [];
  });

  const persist = (nextItems) => {
    setItems(nextItems);
    localStorage.setItem("shoes_store_cart", JSON.stringify(nextItems));
  };

  const addItem = (product, size = product.sizes?.[0] || 40) => {
    const existing = items.find((item) => item.product === product._id && item.size === size);
    const nextItems = existing
      ? items.map((item) =>
          item.product === product._id && item.size === size
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      : [
          ...items,
          {
            product: product._id,
            slug: product.slug,
            name: product.name,
            image: product.image,
            price: product.price,
            quantity: 1,
            size,
          },
        ];

    persist(nextItems);
  };

  const updateQuantity = (product, size, quantity) => {
    const nextItems = items
      .map((item) =>
        item.product === product && item.size === size ? { ...item, quantity } : item
      )
      .filter((item) => item.quantity > 0);

    persist(nextItems);
  };

  const clearCart = () => persist([]);
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  const value = useMemo(
    () => ({ items, addItem, updateQuantity, clearCart, total, count }),
    [items, total, count]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  return useContext(CartContext);
}
