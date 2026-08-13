import { createContext, useContext, useState } from 'react';

const CartContext = createContext();
export const useCart = () => useContext(CartContext);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    const raw = localStorage.getItem('cart');
    return raw ? JSON.parse(raw) : [];
  });

  const save = (next) => {
    setItems(next);
    localStorage.setItem('cart', JSON.stringify(next));
  };

  const add = (product, qty = 1) => {
    const existing = items.find((i) => i._id === product._id);
    if (existing) {
      save(items.map((i) => (i._id === product._id ? { ...i, qty: i.qty + qty } : i)));
    } else {
      save([...items, { _id: product._id, title: product.title, price: product.price, unit: product.unit, qty }]);
    }
  };

  const setQty = (id, qty) => save(items.map((i) => (i._id === id ? { ...i, qty: Math.max(1, qty) } : i)));
  const remove = (id) => save(items.filter((i) => i._id !== id));
  const clear = () => save([]);
  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);

  return (
    <CartContext.Provider value={{ items, add, setQty, remove, clear, total }}>
      {children}
    </CartContext.Provider>
  );
}
