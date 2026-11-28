
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

import { useAuth } from './AuthContext';
import {
  cartApi,
  type Cart,
} from '../services/cart';

interface CartContextType {
  cart: Cart;
  loading: boolean;
  error: string;
  refreshCart: () => Promise<void>;
  addToCart: (productId: number, quantity?: number) => Promise<void>;
  updateQuantity: (itemId: number, quantity: number) => Promise<void>;
  removeFromCart: (itemId: number) => Promise<void>;
  clearCart: () => Promise<void>;
}

const emptyCart: Cart = {
  id: null,
  items: [],
  totalItems: 0,
  subtotal: 0,
};

const CartContext = createContext<CartContextType | undefined>(
  undefined,
);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth();

  const [cart, setCart] = useState<Cart>(emptyCart);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refreshCart = useCallback(async () => {
    if (!user) {
      setCart(emptyCart);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const data = await cartApi.getCart();
      setCart(data);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to load cart';

      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      setCart(emptyCart);
      setError('');
      setLoading(false);
      return;
    }

    let active = true;

    setLoading(true);
    setError('');

    cartApi
      .getCart()
      .then((data) => {
        if (active) setCart(data);
      })
      .catch((err: unknown) => {
        if (!active) return;

        setError(
          err instanceof Error ? err.message : 'Unable to load cart',
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user, authLoading]);

  const addToCart = async (
    productId: number,
    quantity = 1,
  ) => {
    const data = await cartApi.addItem(productId, quantity);
    setCart(data);
    setError('');
  };

  const updateQuantity = async (
    itemId: number,
    quantity: number,
  ) => {
    if (quantity <= 0) {
      await removeFromCart(itemId);
      return;
    }

    const data = await cartApi.updateItem(itemId, quantity);
    setCart(data);
    setError('');
  };

  const removeFromCart = async (itemId: number) => {
    const data = await cartApi.removeItem(itemId);
    setCart(data);
    setError('');
  };

  const clearCart = async () => {
    const data = await cartApi.clearCart();
    setCart(data);
    setError('');
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        error,
        refreshCart,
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

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error('useCart must be used inside CartProvider');
  }

  return context;
}
