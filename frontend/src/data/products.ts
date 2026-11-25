import type { Product } from '../types/product';

export const products: Product[] = [
  {
    id: 1,
    name: 'Minimalist Everyday Watch',
    category: 'Accessories',
    price: 89.99,
    originalPrice: 119.99,
    rating: 4.8,
    reviews: 124,
    image:
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700',
    badge: 'Bestseller',
  },
  {
    id: 2,
    name: 'Classic White Sneakers',
    category: 'Fashion',
    price: 74.99,
    rating: 4.6,
    reviews: 86,
    image:
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700',
  },
  {
    id: 3,
    name: 'Wireless Headphones',
    category: 'Electronics',
    price: 129.99,
    originalPrice: 159.99,
    rating: 4.9,
    reviews: 203,
    image:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700',
    badge: 'Sale',
  },
  {
    id: 4,
    name: 'Everyday Backpack',
    category: 'Accessories',
    price: 59.99,
    rating: 4.7,
    reviews: 95,
    image:
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=700',
  },
];