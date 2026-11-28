import {
  useState,
  type FormEvent,
  type ChangeEvent,
} from 'react';
import { Link } from 'react-router-dom';

import { useCart } from '../context/CartContext';
import {
  checkoutApi,
  type ShippingDetails,
} from '../services/checkout';

const SHIPPING_COST = 5;

const initialForm: ShippingDetails = {
  shippingName: '',
  shippingEmail: '',
  shippingPhone: '',
  shippingAddress: '',
  shippingAddress2: '',
  shippingCity: '',
  shippingPostalCode: '',
  shippingCountry: '',
};

export default function CheckoutPage() {
  const { cart, loading } = useCart();
 

  const [form, setForm] = useState<ShippingDetails>(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const subtotal = cart.subtotal;
  const total = subtotal + SHIPPING_COST;

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');

    if (cart.items.length === 0) {
      setError('Your cart is empty.');
      return;
    }

    try {
      setSubmitting(true);

      const result = await checkoutApi.createCheckout(form);

      // Redirect to Stripe-hosted Checkout.
      window.location.href = result.checkoutUrl;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to start checkout.',
      );
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center">
        <p className="text-gray-600 dark:text-gray-300">
          Loading your cart...
        </p>
      </main>
    );
  }

  if (cart.items.length === 0) {
    return (
      <main className="flex min-h-[60vh] flex-col items-center justify-center px-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Your cart is empty
        </h1>
        <Link
          to="/products"
          className="mt-5 rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700"
        >
          Browse Products
        </Link>
      </main>
    );
  }

  const fields: {
    name: keyof ShippingDetails;
    label: string;
    type?: string;
    required?: boolean;
  }[] = [
    { name: 'shippingName', label: 'Full Name' },
    { name: 'shippingEmail', label: 'Email', type: 'email' },
    { name: 'shippingPhone', label: 'Phone Number', type: 'tel' },
    { name: 'shippingAddress', label: 'Street Address' },
    { name: 'shippingAddress2', label: 'Apartment, suite, etc. (optional)', required: false },
    { name: 'shippingCity', label: 'City' },
    { name: 'shippingPostalCode', label: 'Postal Code' },
    { name: 'shippingCountry', label: 'Country' },
  ];

  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-3xl font-bold text-gray-900 dark:text-white">
        Checkout
      </h1>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
        {/* Shipping form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-6 lg:col-span-2"
        >
          <section className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-900">
            <h2 className="mb-6 text-xl font-semibold text-gray-900 dark:text-white">
              Shipping Information
            </h2>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {fields.map((field) => (
                <div
                  key={field.name}
                  className={
                    field.name === 'shippingAddress'
                      ? 'sm:col-span-2'
                      : ''
                  }
                >
                  <label
                    htmlFor={field.name}
                    className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                  >
                    {field.label}
                  </label>

                  <input
                    id={field.name}
                    name={field.name}
                    type={field.type || 'text'}
                    value={form[field.name] || ''}
                    onChange={handleChange}
                    required={field.required !== false}
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:focus:ring-indigo-900"
                  />
                </div>
              ))}
            </div>
          </section>

          {error && (
            <p className="rounded-lg bg-red-100 p-4 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-indigo-600 px-6 py-4 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting
              ? 'Redirecting to Stripe...'
              : 'Continue to Payment'}
          </button>

          <Link
            to="/cart"
            className="block text-center text-sm font-medium text-indigo-600 hover:text-indigo-800 dark:text-indigo-400"
          >
            Back to Cart
          </Link>
        </form>

        {/* Order summary */}
        <aside className="h-fit rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-900">
          <h2 className="mb-6 text-xl font-semibold text-gray-900 dark:text-white">
            Order Summary
          </h2>

          <div className="space-y-5">
            {cart.items.map((item) => (
              <div key={item.id} className="flex gap-4">
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  className="h-16 w-16 rounded-lg object-cover"
                />

                <div className="min-w-0 flex-1">
                  <p className="font-medium text-gray-900 dark:text-white">
                    {item.product.name}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Quantity: {item.quantity}
                  </p>
                </div>

                <p className="whitespace-nowrap font-medium text-gray-900 dark:text-white">
                  ${(item.product.price * item.quantity).toFixed(2)}
                </p>
              </div>
            ))}
          </div>

          <div className="my-6 border-t border-gray-200 dark:border-gray-700" />

          <div className="space-y-3 text-sm">
            <div className="flex justify-between text-gray-600 dark:text-gray-300">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>

            <div className="flex justify-between text-gray-600 dark:text-gray-300">
              <span>Shipping</span>
              <span>${SHIPPING_COST.toFixed(2)}</span>
            </div>

            <div className="flex justify-between border-t border-gray-200 pt-4 text-lg font-bold text-gray-900 dark:border-gray-700 dark:text-white">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>

          <p className="mt-5 text-xs text-gray-500 dark:text-gray-400">
            Payment will be securely processed by Stripe.
          </p>
        </aside>
      </div>
    </main>
  );
}
