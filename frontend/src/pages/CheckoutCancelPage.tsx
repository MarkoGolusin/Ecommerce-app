
import { Link } from 'react-router-dom';

export default function CheckoutCancelPage() {
  return (
    <main className="flex min-h-[65vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-lg dark:border-gray-700 dark:bg-gray-900">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-yellow-100 text-3xl text-yellow-600 dark:bg-yellow-900/30">
          !
        </div>

        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Payment Cancelled
        </h1>

        <p className="mt-3 text-gray-600 dark:text-gray-300">
          Your checkout was cancelled. You have not completed the
          payment. Your cart items are still available.
        </p>

        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to="/cart"
            className="rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700"
          >
            Return to Cart
          </Link>

          <Link
            to="/products"
            className="rounded-lg border border-gray-300 px-6 py-3 font-semibold text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-800"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </main>
  );
}
