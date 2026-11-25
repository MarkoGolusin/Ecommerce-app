import {
  ShoppingBag,
} from 'lucide-react';

import {
  FaFacebook,
  FaInstagram,
  FaTwitter,
} from 'react-icons/fa';

export default function Footer() {
  return (
    <footer id="about" className="bg-gray-950 text-gray-300">
      <div className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <a href="/" className="mb-5 flex items-center gap-2 text-2xl font-bold text-white">
              <ShoppingBag size={25} />
              Shop<span className="text-indigo-400">Sphere</span>
            </a>

            <p className="max-w-xs text-sm leading-6 text-gray-400">
              Discover quality products, great prices and a shopping
              experience designed around you.
            </p>

            <div className="mt-6 flex gap-4">
  <a href="#" aria-label="Facebook" className="hover:text-indigo-400">
    <FaFacebook size={20} />
  </a>

  <a href="#" aria-label="Instagram" className="hover:text-indigo-400">
    <FaInstagram size={20} />
  </a>

  <a href="#" aria-label="Twitter" className="hover:text-indigo-400">
    <FaTwitter size={20} />
  </a>
</div>
          </div>

          {/* Shopping */}
          <div>
            <h3 className="mb-5 font-semibold text-white">Shopping</h3>
            <ul className="space-y-3 text-sm text-gray-400">
              <li><a href="#products" className="hover:text-white">All Products</a></li>
              <li><a href="#categories" className="hover:text-white">Categories</a></li>
              <li><a href="#products" className="hover:text-white">Featured Products</a></li>
              <li><a href="#products" className="hover:text-white">Special Offers</a></li>
            </ul>
          </div>

          {/* Customer service */}
          <div>
            <h3 className="mb-5 font-semibold text-white">Customer Service</h3>
            <ul className="space-y-3 text-sm text-gray-400">
              <li><a href="#" className="hover:text-white">Contact Us</a></li>
              <li><a href="#" className="hover:text-white">Shipping Information</a></li>
              <li><a href="#" className="hover:text-white">Returns & Refunds</a></li>
              <li><a href="#" className="hover:text-white">FAQ</a></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="mb-5 font-semibold text-white">Stay Connected</h3>
            <p className="mb-4 text-sm leading-6 text-gray-400">
              Subscribe to receive updates about new products and offers.
            </p>

            <form
              className="flex"
              onSubmit={(event) => event.preventDefault()}
            >
              <input
                type="email"
                placeholder="Your email address"
                required
                className="min-w-0 flex-1 rounded-l-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                className="rounded-r-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700"
              >
                Join
              </button>
            </form>
          </div>
        </div>

        <div className="mt-14 border-t border-gray-800 pt-6 text-center text-sm text-gray-500">
          © {new Date().getFullYear()} ShopSphere. All rights reserved.
        </div>
      </div>
    </footer>
  );
}