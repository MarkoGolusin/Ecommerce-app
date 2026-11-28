
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';

import { useCart } from '../context/CartContext';


export default function CartPage() {
  const {
    cart,
    loading,
    error,
    updateQuantity,
    removeFromCart,
  } = useCart();

  const shipping =
    cart.subtotal === 0 || cart.subtotal >= 100 ? 0 : 5.99;

  const total = cart.subtotal + shipping;

  if (loading) {
    return (
      <main className="flex min-h-[65vh] items-center justify-center">
        <p className="text-gray-500 dark:text-gray-400">
          Loading your cart...
        </p>
      </main>
    );
  }

  if (cart.items.length === 0) {
    return (
      <main className="flex min-h-[65vh] flex-col items-center justify-center px-6 text-center">
        <div className="rounded-full bg-indigo-50 p-6 text-indigo-600">
          <ShoppingBag size={42} />
        </div>

        <h1 className="mt-6 text-3xl font-bold text-gray-900 dark:text-white">
          Your cart is empty
        </h1>

        <p className="mt-3 max-w-md text-gray-500 dark:text-gray-400">
          Looks like you haven't added anything to your cart yet.
          Explore our products and find something you'll love.
        </p>

        <Link
          to="/products"
          className="mt-8 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700"
        >
          <ShoppingBag size={19} />
          Start Shopping
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="mb-10">
          <Link
            to="/products"
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-indigo-600 dark:text-gray-400"
          >
            <ArrowLeft size={17} />
            Continue Shopping
          </Link>

          <h1 className="text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
            Shopping Cart
          </h1>

          <p className="mt-2 text-gray-500 dark:text-gray-400">
            You have {cart.totalItems}{' '}
            {cart.totalItems === 1 ? 'item' : 'items'} in your cart.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-lg bg-red-100 p-4 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-400">
            {error}
          </div>
        )}

        <div className="grid items-start gap-8 lg:grid-cols-[1fr_350px]">
          <section className="space-y-4">
            {cart.items.map((item) => {
              const { product, quantity } = item;

              return (
                <article
                  key={item.id}
                  className="flex flex-col gap-5 rounded-2xl border border-gray-100 bg-white p-5 dark:border-gray-800 dark:bg-gray-900 sm:flex-row sm:items-center"
                >
                  <Link
                    to={`/products/${product.id}`}
                    className="h-32 w-full shrink-0 overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800 sm:w-32"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                  </Link>

                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
                      {product.category}
                    </p>

                    <Link
                      to={`/products/${product.id}`}
                      className="mt-1 block font-semibold text-gray-900 hover:text-indigo-600 dark:text-white"
                    >
                      {product.name}
                    </Link>

                    <p className="mt-2 text-lg font-bold text-gray-900 dark:text-white">
                      ${product.price.toFixed(2)}
                    </p>

                    <div className="mt-4 flex items-center gap-3">
                      <div className="inline-flex items-center rounded-lg border border-gray-200 dark:border-gray-700">
                        <button
                          onClick={() =>
                            void updateQuantity(item.id, quantity - 1)
                          }
                          aria-label={`Decrease ${product.name} quantity`}
                          className="p-2 text-gray-600 hover:text-indigo-600 dark:text-gray-300"
                        >
                          <Minus size={16} />
                        </button>

                        <span className="min-w-8 text-center text-sm font-semibold text-gray-900 dark:text-white">
                          {quantity}
                        </span>

                        <button
                          onClick={() =>
                            void updateQuantity(item.id, quantity + 1)
                          }
                          aria-label={`Increase ${product.name} quantity`}
                          className="p-2 text-gray-600 hover:text-indigo-600 dark:text-gray-300"
                        >
                          <Plus size={16} />
                        </button>
                      </div>

                      <button
                        onClick={() => void removeFromCart(item.id)}
                        className="inline-flex items-center gap-1 text-sm text-red-500 hover:text-red-700"
                      >
                        <Trash2 size={16} />
                        Remove
                      </button>
                    </div>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-xs text-gray-400">Item total</p>
                    <p className="mt-1 text-lg font-bold text-gray-900 dark:text-white">
                      ${(product.price * quantity).toFixed(2)}
                    </p>
                  </div>
                </article>
              );
            })}
          </section>

          <aside className="rounded-2xl border border-gray-100 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Order Summary
            </h2>

            <div className="mt-6 space-y-4 text-sm">
              <div className="flex justify-between text-gray-600 dark:text-gray-300">
                <span>Subtotal</span>
                <span>${cart.subtotal.toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-gray-600 dark:text-gray-300">
                <span>Shipping</span>
                <span>
                  {shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}
                </span>
              </div>

              {shipping === 0 && cart.subtotal > 0 && (
                <p className="text-xs text-green-600">
                  Your order qualifies for free shipping.
                </p>
              )}

              <div className="border-t border-gray-100 pt-4 dark:border-gray-700">
                <div className="flex justify-between text-base font-bold text-gray-900 dark:text-white">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>
            </div>

<Link
  to="/checkout"
  className="block w-full rounded-lg bg-indigo-600 px-6 py-3 text-center font-semibold text-white transition hover:bg-indigo-700"
>
  Proceed to Checkout
</Link>

            <Link
              to="/products"
              className="mt-4 block text-center text-sm font-medium text-indigo-600 hover:text-indigo-800"
            >
              Continue Shopping
            </Link>
          </aside>
        </div>
      </div>
    </main>
  );
}
