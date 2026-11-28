
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
} from 'vitest';

import {
  render,
  screen,
  waitFor,
} from '@testing-library/react';

import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

import ProductsPage from './ProductsPage';
import { productApi } from '../services/api';
import { useCart } from '../context/CartContext';
import type { Product } from '../types/product';

// Mock the API and cart context.
vi.mock('../services/api', () => ({
  productApi: {
    getAll: vi.fn(),
  },
}));

vi.mock('../context/CartContext', () => ({
  useCart: vi.fn(),
}));

const mockAddToCart = vi.fn();

const mockProducts: Product[] = [
  {
    id: 1,
    name: 'Gaming Laptop',
    category: 'Electronics',
    price: 100,
    originalPrice: 120,
    rating: 4.8,
    reviews: 125,
    image: '/images/laptop.jpg',
    description: 'A gaming laptop.',
    badge: 'Best Seller',
  },
  {
    id: 2,
    name: 'Wireless Mouse',
    category: 'Electronics',
    price: 50,
    rating: 4.5,
    reviews: 80,
    image: '/images/mouse.jpg',
    description: 'A wireless mouse.',
  },
  {
    id: 3,
    name: 'Programming Book',
    category: 'Books',
    price: 150,
    rating: 4.2,
    reviews: 45,
    image: '/images/book.jpg',
    description: 'A programming book.',
  },
];

function renderProductsPage(initialEntry = '/products') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <ProductsPage />
    </MemoryRouter>,
  );
}

describe('ProductsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(productApi.getAll).mockResolvedValue(
      mockProducts,
    );

    vi.mocked(useCart).mockReturnValue({
      addToCart: mockAddToCart,
    } as unknown as ReturnType<typeof useCart>);
  });

  it('should display the page heading', async () => {
    renderProductsPage();

    expect(
      screen.getByRole('heading', { name: 'All Products' }),
    ).toBeInTheDocument();

    expect(
      await screen.findByText('Gaming Laptop'),
    ).toBeInTheDocument();
  });

  it('should fetch and display products from the API', async () => {
    renderProductsPage();

    expect(
      await screen.findByText('Gaming Laptop'),
    ).toBeInTheDocument();

    expect(screen.getByText('Wireless Mouse')).toBeInTheDocument();
    expect(screen.getByText('Programming Book')).toBeInTheDocument();

    expect(productApi.getAll).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Showing 3 of 3 products')).toBeInTheDocument();
  });

  it('should filter products by search term', async () => {
    const user = userEvent.setup();

    renderProductsPage();

    await screen.findByText('Gaming Laptop');

    const searchInput = screen.getByPlaceholderText(
      'Search products...',
    );

    await user.type(searchInput, 'laptop');

    expect(screen.getByText('Gaming Laptop')).toBeInTheDocument();
    expect(screen.queryByText('Wireless Mouse')).not.toBeInTheDocument();
    expect(screen.queryByText('Programming Book')).not.toBeInTheDocument();

    expect(screen.getByText('Showing 1 of 3 products')).toBeInTheDocument();
  });

  it('should filter products by category', async () => {
    const user = userEvent.setup();

    renderProductsPage();

    await screen.findByText('Gaming Laptop');

    await user.click(
      screen.getByRole('button', { name: 'Books' }),
    );

    expect(screen.getByText('Programming Book')).toBeInTheDocument();
    expect(screen.queryByText('Gaming Laptop')).not.toBeInTheDocument();
    expect(screen.queryByText('Wireless Mouse')).not.toBeInTheDocument();

    expect(screen.getByText('Showing 1 of 3 products')).toBeInTheDocument();
  });

  it('should sort products by price from low to high', async () => {
  const user = userEvent.setup();

  renderProductsPage();

  await screen.findByText('Gaming Laptop');

  await user.selectOptions(
    screen.getByDisplayValue('Featured'),
    'price-low',
  );

  await waitFor(() => {
    const productNames = screen
      .getAllByRole('article')
      .map((card) => {
        const titleLink = Array.from(card.querySelectorAll('a')).find(
          (link) => link.textContent?.trim() ===
            'Wireless Mouse' ||
            link.textContent?.trim() === 'Gaming Laptop' ||
            link.textContent?.trim() === 'Programming Book',
        );

        return titleLink?.textContent?.trim();
      });

    expect(productNames).toEqual([
      'Wireless Mouse',
      'Gaming Laptop',
      'Programming Book',
    ]);
  });
});

  it('should filter products by minimum rating', async () => {
    const user = userEvent.setup();

    renderProductsPage();

    await screen.findByText('Gaming Laptop');

    await user.selectOptions(
      screen.getByDisplayValue('All ratings'),
      '4.5',
    );

    expect(screen.getByText('Gaming Laptop')).toBeInTheDocument();
    expect(screen.getByText('Wireless Mouse')).toBeInTheDocument();
    expect(screen.queryByText('Programming Book')).not.toBeInTheDocument();

    expect(screen.getByText('Showing 2 of 3 products')).toBeInTheDocument();
  });

  it('should filter products by maximum price', async () => {
    renderProductsPage();

    await screen.findByText('Gaming Laptop');

    const priceSlider = screen.getByRole('slider');

    await userEvent.setup();

    // Change the maximum price from $200 to $100.
    const { fireEvent } = await import('@testing-library/react');

    fireEvent.change(priceSlider, {
      target: { value: '100' },
    });

    expect(screen.getByText('Gaming Laptop')).toBeInTheDocument();
    expect(screen.getByText('Wireless Mouse')).toBeInTheDocument();
    expect(screen.queryByText('Programming Book')).not.toBeInTheDocument();

    expect(screen.getByText('Showing 2 of 3 products')).toBeInTheDocument();
  });

  it('should initialize search and category from URL parameters', async () => {
    renderProductsPage(
      '/products?search=laptop&category=Electronics',
    );

    expect(
      await screen.findByText('Gaming Laptop'),
    ).toBeInTheDocument();

    expect(screen.queryByText('Wireless Mouse')).not.toBeInTheDocument();
    expect(screen.queryByText('Programming Book')).not.toBeInTheDocument();

    expect(screen.getByPlaceholderText('Search products...')).toHaveValue(
      'laptop',
    );
  });

  it('should add a product to the cart', async () => {
    const user = userEvent.setup();

    renderProductsPage();

    await screen.findByText('Gaming Laptop');

    await user.click(
      screen.getByRole('button', {
        name: 'Add Gaming Laptop to cart',
      }),
    );

    expect(mockAddToCart).toHaveBeenCalledTimes(1);
    expect(mockAddToCart).toHaveBeenCalledWith(1);
  });

  it('should display an error when the API request fails', async () => {
    vi.mocked(productApi.getAll).mockRejectedValue(
      new Error('Network error'),
    );

    renderProductsPage();

    expect(
      await screen.findByRole('heading', {
        name: 'Unable to load products',
      }),
    ).toBeInTheDocument();

    expect(screen.getByText('Network error')).toBeInTheDocument();
  });

  it('should display a message when no products match the filters', async () => {
    const user = userEvent.setup();

    renderProductsPage();

    await screen.findByText('Gaming Laptop');

    await user.type(
      screen.getByPlaceholderText('Search products...'),
      'Nonexistent Product',
    );

    expect(
      screen.getByRole('heading', { name: 'No products found' }),
    ).toBeInTheDocument();

    expect(
      screen.getByText('Try changing your search or filters.'),
    ).toBeInTheDocument();
  });

  it('should clear filters and display all products again', async () => {
    const user = userEvent.setup();

    renderProductsPage();

    await screen.findByText('Gaming Laptop');

    await user.type(
      screen.getByPlaceholderText('Search products...'),
      'laptop',
    );

    expect(screen.queryByText('Wireless Mouse')).not.toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: 'Clear Filters' }),
    );

    expect(screen.getByText('Gaming Laptop')).toBeInTheDocument();
    expect(screen.getByText('Wireless Mouse')).toBeInTheDocument();
    expect(screen.getByText('Programming Book')).toBeInTheDocument();
  });
});
