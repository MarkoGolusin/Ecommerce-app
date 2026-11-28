
import { useEffect, useState } from 'react';


import {
  BrowserRouter,
  Routes,
  Route,
  Link,
} from 'react-router-dom';

import CategoriesPage from './pages/CategoriesPage';
import AboutPage from './pages/AboutPage';
import HomePage from './pages/HomePage';
import ProductsPage from './pages/ProductsPage';
import ProductDetailsPage from './pages/ProductDetailsPage';
import CartPage from './pages/CartPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CheckoutPage from './pages/CheckoutPage';
import CheckoutSuccessPage from './pages/CheckoutSuccessPage';
import CheckoutCancelPage from './pages/CheckoutCancelPage';

import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import ProtectedRoute from './components/auth/ProtectedRoute';

import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider, useCart } from './context/CartContext';

function AccountPage() {
  const { user, logout } = useAuth();

  const [error, setError] = useState('');

  async function handleLogout() {
    try {
      await logout();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to log out',
      );
    }
  }

  if (!user) return null;

  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-8 shadow-lg dark:border-gray-700 dark:bg-gray-900">
        <h1 className="mb-6 text-3xl font-bold text-gray-900 dark:text-white">
          My Account
        </h1>

        <div className="space-y-4">
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Name
            </p>
            <p className="font-semibold text-gray-900 dark:text-white">
              {user.name}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Email
            </p>
            <p className="font-semibold text-gray-900 dark:text-white">
              {user.email}
            </p>
          </div>
        </div>

        {error && (
          <p className="mt-5 rounded-lg bg-red-100 p-3 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-400">
            {error}
          </p>
        )}

        <button
          onClick={handleLogout}
          className="mt-8 w-full rounded-lg bg-red-600 py-3 font-semibold text-white transition hover:bg-red-700"
        >
          Sign Out
        </button>
      </div>
    </main>
  );
}

function AppContent() {
  const { cart } = useCart();

  const [isDark, setIsDark] = useState(() => {
    const savedTheme = localStorage.getItem('theme');

    if (savedTheme) {
      return savedTheme === 'dark';
    }

    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const handleToggleTheme = () => {
    setIsDark((current) => !current);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <Navbar
        cartCount={cart.totalItems}
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
      />

      <Routes>
        <Route path="/" element={<HomePage />} />

        <Route path="/products" element={<ProductsPage />} />

        <Route
          path="/products/:id"
          element={<ProductDetailsPage />}
        />

        <Route path="/cart" element={<CartPage />} />

        <Route path="/categories" element={<CategoriesPage />} />

        <Route path="/about" element={<AboutPage />} />

        <Route path="/login" element={<LoginPage />} />

        <Route path="/register" element={<RegisterPage />} />

        {/* Protected routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/account" element={<AccountPage />} />
        </Route>

        <Route
          path="*"
          element={
            <main className="flex min-h-[60vh] flex-col items-center justify-center">
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                404 - Page Not Found
              </h1>

              <Link
                to="/"
                className="mt-5 font-semibold text-indigo-600 hover:text-indigo-800"
              >
                Return Home
              </Link>
            </main>
          }
        />

        <Route
  path="/checkout/success"
  element={<CheckoutSuccessPage />}
/>

<Route
  path="/checkout/cancel"
  element={<CheckoutCancelPage />}
/>

{/* Protected routes */}
<Route element={<ProtectedRoute />}>
  <Route path="/account" element={<AccountPage />} />
  <Route path="/checkout" element={<CheckoutPage />} />
</Route>

      </Routes>

      <Footer />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <AppContent />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
