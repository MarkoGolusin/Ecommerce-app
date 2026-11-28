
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
} from '@testing-library/react';

import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

import CartPage from './CartPage';
import { useCart } from '../context/CartContext';

vi.mock('../context/CartContext', () => ({
  useCart: vi.fn(),
}));

const mockUpdateQuantity = vi.fn();
const mockRemoveFromCart = vi.fn();

const mockProduct = {
  id: 1,
  name: 'Gaming Laptop',
  category: 'Electronics',
  price: 50,
  originalPrice: 60,
  rating: 4.8,
  reviews: 125,
  image: '/images/laptop.jpg',
  description: 'A powerful gaming laptop.',
};

const mockCart = {
  items: [
    {
      id: 101,
      productId: 1,
      quantity: 2,
      product: mockProduct,
    },
  ],
  totalItems: 2,
  subtotal: 100,
};

function renderCartPage() {
  return render(
    <MemoryRouter initialEntries={['/cart']}>
      <Routes>
        <Route path="/cart" element={<CartPage />} />
        <Route path="/products" element={<h1>Products Page</h1>} />
        <Route path="/products/:id" element={<h1>Product Details</h1>} />
        <Route path="/checkout" element={<h1>Checkout Page</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('CartPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(useCart).mockReturnValue({
      cart: mockCart,
      loading: false,
      error: null,
      updateQuantity: mockUpdateQuantity,
      removeFromCart: mockRemoveFromCart,
    } as unknown as ReturnType<typeof useCart>);
  });

  it('should display the shopping cart heading', () => {
    renderCartPage();

    expect(
      screen.getByRole('heading', { name: 'Shopping Cart' }),
    ).toBeInTheDocument();

    expect(screen.getByText('You have 2 items in your cart.'))
      .toBeInTheDocument();
  });

  it('should display cart product details', () => {
  renderCartPage();

  expect(screen.getByText('Gaming Laptop')).toBeInTheDocument();
  expect(screen.getByText('Electronics')).toBeInTheDocument();
  expect(screen.getByText('$50.00')).toBeInTheDocument();
  expect(screen.getByText('Item total')).toBeInTheDocument();

  expect(
    screen.getByText('$100.00', { selector: 'p' }),
  ).toBeInTheDocument();
});

  it('should display the loading state', () => {
    vi.mocked(useCart).mockReturnValue({
      cart: { items: [], totalItems: 0, subtotal: 0 },
      loading: true,
      error: null,
      updateQuantity: mockUpdateQuantity,
      removeFromCart: mockRemoveFromCart,
    } as unknown as ReturnType<typeof useCart>);

    renderCartPage();

    expect(screen.getByText('Loading your cart...')).toBeInTheDocument();
  });

  it('should display the empty cart message', () => {
    vi.mocked(useCart).mockReturnValue({
      cart: { items: [], totalItems: 0, subtotal: 0 },
      loading: false,
      error: null,
      updateQuantity: mockUpdateQuantity,
      removeFromCart: mockRemoveFromCart,
    } as unknown as ReturnType<typeof useCart>);

    renderCartPage();

    expect(
      screen.getByRole('heading', { name: 'Your cart is empty' }),
    ).toBeInTheDocument();

    expect(screen.getByText(/haven't added anything to your cart yet/i))
      .toBeInTheDocument();

    expect(
      screen.getByRole('link', { name: 'Start Shopping' }),
    ).toHaveAttribute('href', '/products');
  });

  it('should increase product quantity', async () => {
    const user = userEvent.setup();

    renderCartPage();

    await user.click(
      screen.getByRole('button', {
        name: 'Increase Gaming Laptop quantity',
      }),
    );

    expect(mockUpdateQuantity).toHaveBeenCalledWith(101, 3);
  });

  it('should decrease product quantity', async () => {
    const user = userEvent.setup();

    renderCartPage();

    await user.click(
      screen.getByRole('button', {
        name: 'Decrease Gaming Laptop quantity',
      }),
    );

    expect(mockUpdateQuantity).toHaveBeenCalledWith(101, 1);
  });

  it('should remove a product from the cart', async () => {
    const user = userEvent.setup();

    renderCartPage();

    await user.click(screen.getByRole('button', { name: 'Remove' }));

    expect(mockRemoveFromCart).toHaveBeenCalledWith(101);
  });

  it('should display free shipping for orders of $100 or more', () => {
  renderCartPage();

  expect(screen.getByText('Free')).toBeInTheDocument();

  expect(
    screen.getByText('Your order qualifies for free shipping.'),
  ).toBeInTheDocument();

  expect(
    screen.getAllByText('$100.00'),
  ).toHaveLength(3);
});

  it('should charge $5.99 shipping for orders below $100', () => {
    vi.mocked(useCart).mockReturnValue({
      cart: {
        items: mockCart.items,
        totalItems: 2,
        subtotal: 50,
      },
      loading: false,
      error: null,
      updateQuantity: mockUpdateQuantity,
      removeFromCart: mockRemoveFromCart,
    } as unknown as ReturnType<typeof useCart>);

    renderCartPage();

    expect(screen.getByText('$5.99')).toBeInTheDocument();
    expect(screen.getByText('$55.99')).toBeInTheDocument();
  });

  it('should display an error when the cart request fails', () => {
    vi.mocked(useCart).mockReturnValue({
      cart: mockCart,
      loading: false,
      error: 'Unable to load cart',
      updateQuantity: mockUpdateQuantity,
      removeFromCart: mockRemoveFromCart,
    } as unknown as ReturnType<typeof useCart>);

    renderCartPage();

    expect(screen.getByText('Unable to load cart')).toBeInTheDocument();
  });

  it('should navigate to the checkout page', async () => {
    const user = userEvent.setup();

    renderCartPage();

    await user.click(
      screen.getByRole('link', { name: 'Proceed to Checkout' }),
    );

    expect(
      screen.getByRole('heading', { name: 'Checkout Page' }),
    ).toBeInTheDocument();
  });

  it('should navigate to the products page', async () => {
  const user = userEvent.setup();

  renderCartPage();

  const continueShoppingLinks = screen.getAllByRole('link', {
    name: 'Continue Shopping',
  });

  await user.click(continueShoppingLinks[0]);

  expect(
    screen.getByRole('heading', { name: 'Products Page' }),
  ).toBeInTheDocument();
});
});
