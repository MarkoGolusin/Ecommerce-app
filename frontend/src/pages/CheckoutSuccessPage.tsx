
import { Link, useSearchParams } from 'react-router-dom';

export default function CheckoutSuccessPage() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');

  return (
    <main className="flex min-h-[65vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-lg dark:border-gray-700 dark:bg-gray-900">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-600 dark:bg-green-900/30">
          ✓
        </div>

        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Thank You!
        </h1>

        <p className="mt-3 text-gray-600 dark:text-gray-300">
          You have returned from Stripe Checkout. Your payment is being
          processed and your cart will be updated once payment is
          confirmed.
        </p>

        {sessionId && (
          <p className="mt-4 break-all text-xs text-gray-500 dark:text-gray-400">
            Session reference: {sessionId}
          </p>
        )}

        <Link
          to="/products"
          className="mt-7 inline-block rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700"
        >
          Continue Shopping
        </Link>
      </div>
    </main>
  );
}
