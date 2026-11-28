
import { useMemo, useEffect, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';

import ProductCard from '../components/products/ProductCard';
import { productApi } from '../services/api';
import type { Product } from '../types/product';
import { useCart } from '../context/CartContext';



export default function ProductsPage() {
  const { addToCart } = useCart();
  const [searchParams] = useSearchParams();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState(
    searchParams.get('search') ?? '',
  );

  const [category, setCategory] = useState(
    searchParams.get('category') ?? 'All',
  );

  const [sort, setSort] = useState('featured');
  const [maxPrice, setMaxPrice] = useState(200);
  const [minRating, setMinRating] = useState(0);

  // Fetch products from the backend
  useEffect(() => {
    let cancelled = false;

    async function fetchProducts() {
      try {
        setLoading(true);
        setError(null);

        const data = await productApi.getAll();

        if (!cancelled) {
          setProducts(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Failed to load products.',
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  // Sync filters with URL parameters
  useEffect(() => {
    setSearch(searchParams.get('search') ?? '');
    setCategory(searchParams.get('category') ?? 'All');
  }, [searchParams]);

  // Generate categories from database products
  const categories = useMemo(
    () => [
      'All',
      ...Array.from(
        new Set(products.map((product) => product.category)),
      ).sort(),
    ],
    [products],
  );

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    const result = products.filter((product) => {
      const matchesSearch = product.name
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesCategory =
        category === 'All' || product.category === category;

      const matchesPrice = product.price <= maxPrice;
      const matchesRating = product.rating >= minRating;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesPrice &&
        matchesRating
      );
    });

    switch (sort) {
      case 'price-low':
        result.sort((a, b) => a.price - b.price);
        break;

      case 'price-high':
        result.sort((a, b) => b.price - a.price);
        break;

      case 'rating':
        result.sort((a, b) => b.rating - a.rating);
        break;

      case 'name':
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
    }

    return result;
  }, [products, search, category, sort, maxPrice, minRating]);

  const clearFilters = () => {
    setSearch('');
    setCategory('All');
    setSort('featured');
    setMaxPrice(200);
    setMinRating(0);
  };

  return (
    <main className="min-h-screen bg-gray-50">
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-6 py-12">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-indigo-600">
            Our collection
          </p>

          <h1 className="text-4xl font-bold text-gray-900">
            All Products
          </h1>

          <p className="mt-3 text-gray-500">
            Explore our collection and find something you love.
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-12 lg:grid-cols-[250px_1fr]">
        {/* Filters */}
        <aside className="h-fit rounded-2xl border border-gray-100 bg-white p-6">
          <div className="mb-6 flex items-center gap-2">
            <SlidersHorizontal size={19} className="text-indigo-600" />

            <h2 className="text-lg font-semibold text-gray-900">
              Filters
            </h2>
          </div>

          {/* Categories */}
          <div className="mb-7">
            <h3 className="mb-3 font-semibold text-gray-800">
              Categories
            </h3>

            <div className="flex flex-wrap gap-2 lg:flex-col">
              {categories.map((item) => (
                <button
                  key={item}
                  onClick={() => setCategory(item)}
                  className={`rounded-lg px-3 py-2 text-left text-sm transition ${
                    category === item
                      ? 'bg-indigo-50 font-semibold text-indigo-700'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {/* Price */}
          <div className="mb-7 border-t border-gray-100 pt-6">
            <div className="mb-3 flex justify-between">
              <h3 className="font-semibold text-gray-800">
                Maximum Price
              </h3>

              <span className="text-sm font-medium text-indigo-600">
                ${maxPrice}
              </span>
            </div>

            <input
              type="range"
              min="0"
              max="200"
              step="5"
              value={maxPrice}
              onChange={(event) =>
                setMaxPrice(Number(event.target.value))
              }
              className="w-full accent-indigo-600"
            />

            <div className="mt-1 flex justify-between text-xs text-gray-400">
              <span>$0</span>
              <span>$200</span>
            </div>
          </div>

          {/* Rating */}
          <div className="border-t border-gray-100 pt-6">
            <h3 className="mb-3 font-semibold text-gray-800">
              Minimum Rating
            </h3>

            <select
              value={minRating}
              onChange={(event) =>
                setMinRating(Number(event.target.value))
              }
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
            >
              <option value={0}>All ratings</option>
              <option value={4}>4 stars & above</option>
              <option value={4.5}>4.5 stars & above</option>
              <option value={4.8}>4.8 stars & above</option>
            </select>
          </div>

          <button
            onClick={clearFilters}
            className="mt-7 w-full rounded-lg border border-gray-200 py-2 text-sm font-medium text-gray-600 transition hover:border-indigo-600 hover:text-indigo-600"
          >
            Clear Filters
          </button>
        </aside>

        {/* Products */}
        <section>
          <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search products..."
                className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-indigo-500"
              />
            </div>

            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none focus:border-indigo-500"
            >
              <option value="featured">Featured</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="name">Name: A to Z</option>
            </select>
          </div>

          {/* Loading state */}
          {loading && (
            <div className="flex justify-center py-16">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
            </div>
          )}

          {/* Error state */}
          {!loading && error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
              <h2 className="font-semibold text-red-700">
                Unable to load products
              </h2>

              <p className="mt-2 text-sm text-red-600">
                {error}
              </p>
            </div>
          )}

          {/* Product results */}
          {!loading && !error && (
            <>
              <p className="mb-5 text-sm text-gray-500">
                Showing {filteredProducts.length} of {products.length} products
              </p>

              {filteredProducts.length > 0 ? (
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {filteredProducts.map((product) => (
                    <ProductCard
  key={product.id}
  product={product}
  onAddToCart={(productId) => addToCart(productId)}
/>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-gray-100 bg-white px-6 py-16 text-center">
                  <h2 className="text-xl font-semibold text-gray-900">
                    No products found
                  </h2>

                  <p className="mt-2 text-gray-500">
                    Try changing your search or filters.
                  </p>

                  <button
                    onClick={clearFilters}
                    className="mt-5 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                  >
                    Reset Filters
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  );
}
