
import type { Product } from '../types/product';

const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export interface CartItem {
  id: number;
  productId: number;
  quantity: number;
  product: Product;
}

export interface Cart {
  id: number | null;
  items: CartItem[];
  totalItems: number;
  subtotal: number;
}

interface CartResponse {
  success: boolean;
  message?: string;
  data: Cart;
}

async function cartRequest(
  endpoint: string,
  options: RequestInit = {},
): Promise<CartResponse> {
  const response = await fetch(`${API_BASE_URL}/cart${endpoint}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || 'Cart request failed');
  }

  return result;
}

export const cartApi = {
  async getCart(): Promise<Cart> {
    const result = await cartRequest('');
    return result.data;
  },

  async addItem(
    productId: number,
    quantity = 1,
  ): Promise<Cart> {
    const result = await cartRequest('/items', {
      method: 'POST',
      body: JSON.stringify({ productId, quantity }),
    });

    return result.data;
  },

  async updateItem(
    itemId: number,
    quantity: number,
  ): Promise<Cart> {
    const result = await cartRequest(`/items/${itemId}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity }),
    });

    return result.data;
  },

  async removeItem(itemId: number): Promise<Cart> {
    const result = await cartRequest(`/items/${itemId}`, {
      method: 'DELETE',
    });

    return result.data;
  },

  async clearCart(): Promise<Cart> {
    const result = await cartRequest('', {
      method: 'DELETE',
    });

    return result.data;
  },
};
