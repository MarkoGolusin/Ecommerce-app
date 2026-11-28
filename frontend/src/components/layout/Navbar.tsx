
import {
  Search,
  ShoppingBag,
  UserRound,
  Menu,
  X,
  Sun,
  Moon,
  LogOut,
  ArrowRight,
} from 'lucide-react';

import { useState, type FormEvent } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

interface NavbarProps {
  cartCount: number;
  isDark: boolean;
  onToggleTheme: () => void;
}

const navigationLinks = [
  { name: 'Home', path: '/' },
  { name: 'Products', path: '/products' },
  { name: 'Categories', path: '/categories' },
  { name: 'About', path: '/about' },
];

export default function Navbar({
  cartCount,
  isDark,
  onToggleTheme,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [logoutError, setLogoutError] = useState('');

  const navigate = useNavigate();
  const { user, logout, loading } = useAuth();

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const query = search.trim();

    if (!query) return;

    navigate(`/products?search=${encodeURIComponent(query)}`);
    setSearchOpen(false);
    setSearch('');
    setMenuOpen(false);
  };

  const handleLogout = async () => {
    setLogoutError('');

    try {
      await logout();
      setMenuOpen(false);
      navigate('/');
    } catch (error) {
      setLogoutError(
        error instanceof Error ? error.message : 'Unable to log out',
      );
    }
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200/70 bg-white/90 backdrop-blur-xl dark:border-gray-800 dark:bg-gray-950/90">

      {/* MAIN NAVBAR */}
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-5 px-5 sm:px-6">

        {/* LOGO */}
        <Link
          to="/"
          onClick={closeMenu}
          className="group flex shrink-0 items-center gap-2.5"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/20 transition duration-300 group-hover:rotate-[-8deg] group-hover:scale-105">
            <ShoppingBag size={21} strokeWidth={2.3} />
          </div>

          <span className="text-[21px] font-extrabold tracking-tight text-gray-900 dark:text-white">
            Shop<span className="text-indigo-600 dark:text-indigo-400">Test</span>
          </span>
        </Link>

        {/* DESKTOP NAVIGATION */}
        <nav className="hidden items-center gap-1 rounded-full bg-gray-100/80 p-1 dark:bg-gray-800/70 md:flex">
          {navigationLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === '/'}
              className={({ isActive }) =>
                `rounded-full px-5 py-2.5 text-sm font-semibold transition duration-200 ${
                  isActive
                    ? 'bg-white text-indigo-600 shadow-sm dark:bg-gray-700 dark:text-indigo-300'
                    : 'text-gray-600 hover:text-gray-950 dark:text-gray-300 dark:hover:text-white'
                }`
              }
            >
              {link.name}
            </NavLink>
          ))}
        </nav>

        {/* ACTIONS */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">

          {/* SEARCH */}
          <button
            aria-label={searchOpen ? 'Close search' : 'Search products'}
            aria-expanded={searchOpen}
            onClick={() => setSearchOpen(!searchOpen)}
            className={`flex h-10 w-10 items-center justify-center rounded-full transition duration-200 ${
              searchOpen
                ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300'
                : 'text-gray-600 hover:bg-gray-100 hover:text-indigo-600 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-indigo-400'
            }`}
          >
            {searchOpen ? <X size={20} /> : <Search size={20} />}
          </button>

          {/* ACCOUNT */}
          {!loading && (
            user ? (
              <div className="hidden items-center gap-2 sm:flex">
                <Link
                  to="/account"
                  aria-label="My account"
                  title="My account"
                  className="flex max-w-36 items-center gap-2 rounded-full px-3 py-2 text-gray-700 transition hover:bg-gray-100 hover:text-indigo-600 dark:text-gray-200 dark:hover:bg-gray-800"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                    <UserRound size={17} />
                  </div>
                  <span className="truncate text-sm font-semibold">
                    {user.name}
                  </span>
                </Link>

                <button
                  onClick={handleLogout}
                  aria-label="Sign out"
                  title="Sign out"
                  className="flex h-10 w-10 items-center justify-center rounded-full text-gray-500 transition hover:bg-red-50 hover:text-red-600 dark:text-gray-400 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                >
                  <LogOut size={19} />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                aria-label="Sign in"
                title="Sign in"
                className="hidden h-10 w-10 items-center justify-center rounded-full text-gray-600 transition hover:bg-gray-100 hover:text-indigo-600 dark:text-gray-300 dark:hover:bg-gray-800 sm:flex"
              >
                <UserRound size={20} />
              </Link>
            )
          )}

          {/* CART */}
          <Link
            to="/cart"
            aria-label="Shopping cart"
            className="group relative flex h-10 w-10 items-center justify-center rounded-full text-gray-700 transition hover:bg-indigo-50 hover:text-indigo-600 dark:text-gray-200 dark:hover:bg-indigo-500/10 dark:hover:text-indigo-400"
          >
            <ShoppingBag
              size={21}
              className="transition-transform group-hover:-translate-y-0.5"
            />

            {cartCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-[19px] min-w-[19px] items-center justify-center rounded-full border-2 border-white bg-indigo-600 px-1 text-[10px] font-bold text-white dark:border-gray-950">
                {cartCount}
              </span>
            )}
          </Link>

          {/* THEME */}
          <button
            onClick={onToggleTheme}
            className="flex h-10 w-10 items-center justify-center rounded-full text-gray-600 transition hover:bg-gray-100 hover:text-indigo-600 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-indigo-400"
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Light mode' : 'Dark mode'}
          >
            {isDark ? <Sun size={19} /> : <Moon size={19} />}
          </button>

          {/* MOBILE MENU */}
          <button
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
            className="flex h-10 w-10 items-center justify-center rounded-full text-gray-700 transition hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800 md:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* LOGOUT ERROR */}
      {logoutError && (
        <p className="border-t border-red-100 bg-red-50 px-6 py-2.5 text-center text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
          {logoutError}
        </p>
      )}

      {/* SEARCH PANEL */}
      {searchOpen && (
        <div className="border-t border-gray-100 bg-white/95 px-5 py-5 shadow-lg shadow-gray-900/5 dark:border-gray-800 dark:bg-gray-950/95">
          <form
            onSubmit={handleSearch}
            className="mx-auto flex max-w-2xl items-center gap-3"
          >
            <div className="flex flex-1 items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 transition focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/10 dark:border-gray-700 dark:bg-gray-900">
              <Search size={19} className="shrink-0 text-gray-400" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="What are you looking for?"
                autoFocus
                className="h-12 min-w-0 flex-1 bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400 dark:text-white"
              />
            </div>

            <button
              type="submit"
              className="flex h-12 items-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              Search
              <ArrowRight size={17} />
            </button>
          </form>
        </div>
      )}

      {/* MOBILE NAVIGATION */}
      {menuOpen && (
        <nav className="border-t border-gray-100 bg-white px-5 py-5 shadow-xl dark:border-gray-800 dark:bg-gray-950 md:hidden">
          <div className="flex flex-col gap-1">
            {navigationLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === '/'}
                onClick={closeMenu}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-4 py-3.5 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300'
                      : 'text-gray-700 hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-gray-900'
                  }`
                }
              >
                {link.name}
                <ArrowRight size={17} className="opacity-40" />
              </NavLink>
            ))}
          </div>

          <div className="my-4 border-t border-gray-100 dark:border-gray-800" />

          {!loading && (
            user ? (
              <div className="flex flex-col gap-2">
                <Link
                  to="/account"
                  onClick={closeMenu}
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-gray-900"
                >
                  <UserRound size={19} />
                  My Account ({user.name})
                </Link>

                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
                >
                  <LogOut size={19} />
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="rounded-xl border border-gray-200 py-3 text-center text-sm font-semibold text-gray-700 transition hover:border-indigo-500 hover:text-indigo-600 dark:border-gray-700 dark:text-gray-200"
                >
                  Sign In
                </Link>

                <Link
                  to="/register"
                  onClick={closeMenu}
                  className="rounded-xl bg-indigo-600 py-3 text-center text-sm font-semibold text-white transition hover:bg-indigo-700"
                >
                  Create Account
                </Link>
              </div>
            )
          )}
        </nav>
      )}
    </header>
  );
}
