
import type { Product } from '../types/product';

const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

interface ProductsResponse {
  success: boolean;
  count: number;
  data: ApiProduct[];
}

interface ApiProduct extends Omit<Product, 'category'> {
  category: string | {
    id: number;
    name: string;
    createdAt: string;
    updatedAt: string;
  };
}

function normalizeProduct(product: ApiProduct): Product {
  return {
    ...product,
    category:
      typeof product.category === 'string'
        ? product.category
        : product.category.name,
  };
}

async function request<T>(endpoint: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`);
  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || 'Something went wrong');
  }

  return result as T;
}

export const productApi = {
  async getAll(): Promise<Product[]> {
    const result = await request<ProductsResponse>('/products');

    return result.data.map(normalizeProduct);
  },

  async getById(id: number): Promise<Product> {
    const result = await request<ApiResponse<ApiProduct>>(
      `/products/${id}`,
    );

    return normalizeProduct(result.data);
  },
};
