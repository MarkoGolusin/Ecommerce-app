import {
  Search,
  ShoppingBag,
  UserRound,
  Menu,
  X,
} from 'lucide-react';
import { useState } from 'react';

interface NavbarProps {
  cartCount: number;
}

export default function Navbar({ cartCount }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
        {/* Logo */}
        <a href="/" className="text-2xl font-bold tracking-tight text-gray-900">
          Shop<span className="text-indigo-600">Sphere</span>
        </a>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-8 md:flex">
          <a href="/" className="text-sm font-medium text-gray-900 hover:text-indigo-600">
            Home
          </a>
          <a href="#products" className="text-sm font-medium text-gray-600 hover:text-indigo-600">
            Products
          </a>
          <a href="#categories" className="text-sm font-medium text-gray-600 hover:text-indigo-600">
            Categories
          </a>
          <a href="#about" className="text-sm font-medium text-gray-600 hover:text-indigo-600">
            About
          </a>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-5">
          <button
            aria-label="Search products"
            className="hidden text-gray-700 hover:text-indigo-600 sm:block"
          >
            <Search size={21} />
          </button>

          <button
            aria-label="Account"
            className="hidden text-gray-700 hover:text-indigo-600 sm:block"
          >
            <UserRound size={21} />
          </button>

          <a
            href="/cart"
            aria-label="Shopping cart"
            className="relative text-gray-700 hover:text-indigo-600"
          >
            <ShoppingBag size={22} />

            {cartCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-indigo-600 px-1 text-xs font-semibold text-white">
                {cartCount}
              </span>
            )}
          </a>

          {/* Mobile menu button */}
          <button
            aria-label="Toggle navigation"
            className="text-gray-700 md:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile navigation */}
      {menuOpen && (
        <nav className="border-t border-gray-100 bg-white px-6 py-4 md:hidden">
          <div className="flex flex-col gap-4">
            <a href="/" onClick={() => setMenuOpen(false)}>Home</a>
            <a href="#products" onClick={() => setMenuOpen(false)}>Products</a>
            <a href="#categories" onClick={() => setMenuOpen(false)}>Categories</a>
            <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
          </div>
        </nav>
      )}
    </header>
  );
}