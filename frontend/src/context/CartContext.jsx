import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const CartContext = createContext(null);
const GUEST_CART_KEY = 'techworld_guest_cart';

const readGuestCart = () => {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const writeGuestCart = (items) => {
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
};

export const CartProvider = ({ children }) => {
  const { isAuthenticated, token } = useAuth();
  const { showToast } = useToast();
  const [items, setItems] = useState([]);
  const [cartLoading, setCartLoading] = useState(false);

  const computeTotals = (cartItems) => {
    const subtotal = Number(
      cartItems.reduce((sum, entry) => sum + entry.product.price * entry.quantity, 0).toFixed(2)
    );
    const itemCount = cartItems.reduce((sum, entry) => sum + entry.quantity, 0);
    return { subtotal, itemCount };
  };

  const loadCart = useCallback(async () => {
    if (!isAuthenticated || !token) {
      const guestItems = readGuestCart();
      setItems(guestItems);
      return;
    }

    setCartLoading(true);
    try {
      const guestItems = readGuestCart();
      if (guestItems.length > 0) {
        const syncPayload = guestItems.map((g) => ({
          productId: g.product._id,
          quantity: g.quantity,
        }));
        localStorage.removeItem(GUEST_CART_KEY);
        const { data } = await api.post('/cart/sync', { items: syncPayload });
        setItems(data.items || []);
      } else {
        const { data } = await api.get('/cart');
        setItems(data.items || []);
      }
    } catch {
      setItems([]);
    } finally {
      setCartLoading(false);
    }
  }, [isAuthenticated, token]);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const addToCart = async (product, quantity = 1) => {
    if (!product || product.stock < 1) {
      showToast('This product is currently out of stock', 'error');
      return false;
    }

    if (!isAuthenticated) {
      const guestItems = [...readGuestCart()];
      const idx = guestItems.findIndex((entry) => entry.product._id === product._id);
      const nextQty = idx > -1 ? guestItems[idx].quantity + quantity : quantity;

      if (nextQty > product.stock) {
        showToast(`Only ${product.stock} unit(s) available in stock`, 'error');
        return false;
      }

      if (idx > -1) {
        guestItems[idx] = {
          ...guestItems[idx],
          product,
          quantity: nextQty,
          lineTotal: Number((product.price * nextQty).toFixed(2)),
        };
      } else {
        guestItems.push({
          product,
          quantity,
          lineTotal: Number((product.price * quantity).toFixed(2)),
        });
      }

      writeGuestCart(guestItems);
      setItems(guestItems);
      showToast(`${product.name} added to cart`, 'success');
      return true;
    }

    try {
      const { data } = await api.post('/cart', { productId: product._id, quantity });
      setItems(data.items || []);
      showToast(`${product.name} added to cart`, 'success');
      return true;
    } catch (error) {
      showToast(error.response?.data?.message || 'Unable to add item to cart', 'error');
      return false;
    }
  };

  const updateQuantity = async (productId, quantity, maxStock) => {
    if (quantity <= 0) {
      return removeItem(productId);
    }

    if (maxStock !== undefined && quantity > maxStock) {
      showToast(`Only ${maxStock} unit(s) available in stock`, 'error');
      return false;
    }

    if (!isAuthenticated) {
      const updated = readGuestCart().map((entry) =>
        entry.product._id === productId
          ? {
              ...entry,
              quantity,
              lineTotal: Number((entry.product.price * quantity).toFixed(2)),
            }
          : entry
      );
      writeGuestCart(updated);
      setItems(updated);
      return true;
    }

    try {
      const { data } = await api.put(`/cart/${productId}`, { quantity });
      setItems(data.items || []);
      return true;
    } catch (error) {
      showToast(error.response?.data?.message || 'Unable to update quantity', 'error');
      return false;
    }
  };

  const removeItem = async (productId) => {
    if (!isAuthenticated) {
      const updated = readGuestCart().filter((entry) => entry.product._id !== productId);
      writeGuestCart(updated);
      setItems(updated);
      showToast('Item removed from cart', 'info');
      return;
    }

    try {
      const { data } = await api.delete(`/cart/${productId}`);
      setItems(data.items || []);
      showToast('Item removed from cart', 'info');
    } catch (error) {
      showToast(error.response?.data?.message || 'Unable to remove item', 'error');
    }
  };

  const clearCart = async () => {
    if (!isAuthenticated) {
      localStorage.removeItem(GUEST_CART_KEY);
      setItems([]);
      return;
    }

    try {
      await api.delete('/cart');
      setItems([]);
    } catch {
      setItems([]);
    }
  };

  const { subtotal, itemCount } = computeTotals(items);
  const shippingFee = items.length === 0 ? 0 : subtotal >= 999 ? 0 : 99;
  const totalAmount = Number((subtotal + shippingFee).toFixed(2));

  return (
    <CartContext.Provider
      value={{
        items,
        subtotal,
        shippingFee,
        totalAmount,
        itemCount,
        cartLoading,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        reloadCart: loadCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
