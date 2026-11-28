
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

import ProductCard from './ProductCard';
import type { Product } from '../../types/product';

const mockProduct: Product = {
  id: 1,
  name: 'Gaming Laptop',
  category: 'Electronics',
  price: 999.99,
  originalPrice: 1199.99,
  rating: 4.8,
  reviews: 125,
  image: '/images/laptop.jpg',
  description: 'A powerful gaming laptop.',
  badge: 'Best Seller',
};

function renderProductCard(
  product: Product = mockProduct,
  onAddToCart = vi.fn(),
) {
  render(
    <MemoryRouter>
      <ProductCard
        product={product}
        onAddToCart={onAddToCart}
      />
    </MemoryRouter>,
  );

  return { onAddToCart };
}

describe('ProductCard', () => {
  it('should display the product name and category', () => {
    renderProductCard();

    expect(screen.getByText('Gaming Laptop')).toBeInTheDocument();
    expect(screen.getByText('Electronics')).toBeInTheDocument();
  });

  it('should display the product price', () => {
    renderProductCard();

    expect(screen.getByText('$999.99')).toBeInTheDocument();
  });

  it('should display the original price when available', () => {
  renderProductCard();

  expect(screen.getByText('$1199.99')).toBeInTheDocument();
});

  it('should display the product rating and reviews', () => {
    renderProductCard();

    expect(screen.getByText('4.8')).toBeInTheDocument();
    expect(screen.getByText('(125 reviews)')).toBeInTheDocument();
  });

  it('should display the product badge when available', () => {
    renderProductCard();

    expect(screen.getByText('Best Seller')).toBeInTheDocument();
  });

  it('should not display the badge when it is not provided', () => {
    const product = { ...mockProduct, badge: undefined };

    renderProductCard(product);

    expect(screen.queryByText('Best Seller')).not.toBeInTheDocument();
  });

  it('should link to the correct product details page', () => {
    renderProductCard();

    const links = screen.getAllByRole('link', {
      name: /gaming laptop/i,
    });

    expect(links.length).toBeGreaterThan(0);

    links.forEach((link) => {
      expect(link).toHaveAttribute('href', '/products/1');
    });
  });

  it('should call onAddToCart with the product ID when clicked', async () => {
    const user = userEvent.setup();
    const onAddToCart = vi.fn();

    renderProductCard(mockProduct, onAddToCart);

    const addButton = screen.getByRole('button', {
      name: 'Add Gaming Laptop to cart',
    });

    await user.click(addButton);

    expect(onAddToCart).toHaveBeenCalledTimes(1);
    expect(onAddToCart).toHaveBeenCalledWith(1);
  });
});
