
import {
  ArrowRight,
  ArrowUpRight,
  Truck,
  ShieldCheck,
  RotateCcw,
  Sparkles,
  ShoppingBag,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';

import ProductCard from '../components/products/ProductCard';
import { productApi } from '../services/api';
import type { Product } from '../types/product';
import { useCart } from '../context/CartContext';

const categories = [
  {
    name: 'Electronics',
    subtitle: 'Technology that inspires',
    image:
      'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=900',
    number: '01',
  },
  {
    name: 'Fashion',
    subtitle: 'Find your own style',
    image:
      'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=900',
    number: '02',
  },
  {
    name: 'Accessories',
    subtitle: 'The finishing touches',
    image:
      'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=900',
    number: '03',
  },
];

const benefits = [
  {
    icon: Truck,
    title: 'Free Shipping',
    description: 'On qualifying orders',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Shopping',
    description: 'Safe and protected checkout',
  },
  {
    icon: RotateCcw,
    title: 'Easy Returns',
    description: 'Shopping without worries',
  },
];

const filters = ['All', 'Electronics', 'Fashion', 'Accessories'];

export default function HomePage() {
  const { addToCart } = useCart();

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

  const featuredProductIds = [1, 2, 3, 4];

  const filteredProducts =
    selectedCategory === 'All'
      ? products.filter((product) =>
          featuredProductIds.includes(product.id),
        )
      : products
          .filter((product) => product.category === selectedCategory)
          .slice(0, 4);

  const scrollToProducts = () => {
    document.getElementById('products')?.scrollIntoView({
      behavior: 'smooth',
    });
  };

  const selectCategory = (category: string) => {
    setSelectedCategory(category);
    scrollToProducts();
  };

  return (
    <main className="overflow-hidden bg-white text-gray-900 dark:bg-gray-950 dark:text-white">

      {/* HERO */}
      <section className="relative isolate bg-[#101323] text-white">
        <div className="absolute inset-0 -z-10">
          <img
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=2000"
            alt=""
            className="h-full w-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#101323] via-[#101323]/90 to-[#101323]/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#101323] via-transparent to-transparent" />
        </div>

        <div className="mx-auto grid min-h-[620px] max-w-7xl items-center gap-12 px-6 py-20 md:grid-cols-2 md:py-28">
          <div className="relative z-10">
            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 backdrop-blur-md">
              <Sparkles size={15} className="text-indigo-300" />
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-gray-200">
                A better way to shop
              </span>
            </div>

            <h1 className="max-w-2xl text-5xl font-bold leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">
              Find your
              <br />
              next favorite
              <br />
              <span className="bg-gradient-to-r from-indigo-300 via-violet-300 to-purple-400 bg-clip-text text-transparent">
                something.
              </span>
            </h1>

            <p className="mt-7 max-w-lg text-base leading-8 text-gray-300 sm:text-lg">
              Discover products that match your lifestyle.
              Explore carefully selected collections and
              enjoy a shopping experience made around you.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <button
                onClick={scrollToProducts}
                className="group inline-flex items-center gap-3 rounded-xl bg-indigo-500 px-7 py-4 font-semibold text-white shadow-lg shadow-indigo-950/30 transition duration-300 hover:-translate-y-1 hover:bg-indigo-400 hover:shadow-indigo-500/25"
              >
                Explore Collection
                <ArrowRight
                  size={19}
                  className="transition-transform group-hover:translate-x-1"
                />
              </button>

              <Link
                to="/products"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-7 py-4 font-semibold text-white transition hover:border-white/50 hover:bg-white/10"
              >
                All Products
                <ArrowUpRight size={18} />
              </Link>
            </div>

            <div className="mt-14 flex items-center gap-4 border-t border-white/15 pt-7">
              <div className="flex -space-x-2">
                <div className="h-9 w-9 rounded-full border-2 border-[#101323] bg-indigo-400" />
                <div className="h-9 w-9 rounded-full border-2 border-[#101323] bg-violet-400" />
                <div className="h-9 w-9 rounded-full border-2 border-[#101323] bg-purple-300" />
              </div>
              <p className="text-sm text-gray-300">
                <span className="font-semibold text-white">
                  Discover something new.
                </span>
                <br />
                Your next favorite is waiting.
              </p>
            </div>
          </div>

          <div className="relative hidden md:block">
            <div className="absolute -inset-5 rounded-[2rem] bg-gradient-to-br from-indigo-500/30 to-purple-500/10 blur-3xl" />

            <div className="relative overflow-hidden rounded-[2rem] border border-white/15 bg-white/5 p-3 shadow-2xl backdrop-blur-sm">
              <img
                src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1100"
                alt="Curated fashion collection"
                className="h-[470px] w-full rounded-[1.5rem] object-cover"
              />

              <div className="absolute bottom-7 left-7 right-7 flex items-center justify-between rounded-2xl border border-white/20 bg-black/40 p-5 backdrop-blur-xl">
                <div>
                  <p className="text-xs font-medium uppercase tracking-widest text-indigo-200">
                    The Shop edit
                  </p>
                  <p className="mt-1 text-lg font-semibold text-white">
                    Discover your style.
                  </p>
                </div>
                <Link
  to="/categories"
  className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-gray-900 transition-transform duration-300 hover:scale-110"
  aria-label="Explore categories"
>
  <ArrowUpRight size={21} />
</Link>
              </div>
            </div>

            <div className="absolute -right-5 -top-5 flex h-20 w-20 items-center justify-center rounded-2xl bg-indigo-500 shadow-xl shadow-indigo-950/30">
              <ShoppingBag size={34} className="text-white" />
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-indigo-500 via-violet-400 to-transparent" />
      </section>

      {/* BENEFITS */}
      <section className="border-b border-gray-100 bg-white dark:border-gray-800 dark:bg-gray-950">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-9 sm:grid-cols-3">
          {benefits.map(({ icon: Icon, title, description }) => (
            <div key={title} className="group flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 transition duration-300 group-hover:scale-110 group-hover:bg-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-400 dark:group-hover:bg-indigo-500/20">
                <Icon size={23} />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  {title}
                </h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  {description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CATEGORIES */}
      <section
        id="categories"
        className="mx-auto max-w-7xl px-6 py-24"
      >
        <div className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-400">
              Explore our world
            </p>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Find your category.
            </h2>
            <p className="mt-4 max-w-lg text-gray-500 dark:text-gray-400">
              From everyday essentials to the little things
              that make a difference.
            </p>
          </div>

          <Link
            to="/categories"
            className="inline-flex items-center gap-2 font-semibold text-indigo-600 transition hover:gap-3 dark:text-indigo-400"
          >
            Browse Categories
            <ArrowRight size={18} />
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-3">
          {categories.map((category) => (
            <button
              key={category.name}
              onClick={() => selectCategory(category.name)}
              className="group relative h-[340px] overflow-hidden rounded-3xl bg-gray-200 text-left shadow-sm"
            >
              <img
                src={category.image}
                alt={category.name}
                loading="lazy"
                className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-110"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/5 transition duration-300 group-hover:from-black/90" />

              <span className="absolute right-6 top-6 rounded-full border border-white/30 bg-black/20 px-4 py-2 text-xs font-semibold tracking-widest text-white backdrop-blur-md">
                {category.number}
              </span>

              <div className="absolute bottom-0 left-0 right-0 p-7">
                <p className="mb-2 text-sm text-gray-300">
                  {category.subtitle}
                </p>

                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-bold text-white sm:text-3xl">
                    {category.name}
                  </h3>

                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-gray-900 transition duration-300 group-hover:rotate-45 group-hover:bg-indigo-500 group-hover:text-white">
                    <ArrowUpRight size={21} />
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* PRODUCTS */}
      <section
        id="products"
        className="bg-gray-50 py-24 dark:bg-gray-900/50"
      >
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-400">
                Handpicked for you
              </p>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Featured products.
              </h2>
              <p className="mt-4 text-gray-500 dark:text-gray-400">
                Good finds. Great style. Everyday essentials.
              </p>
            </div>

            <Link
              to="/products"
              className="group inline-flex items-center gap-2 font-semibold text-indigo-600 transition hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300"
            >
              View All Products
              <ArrowUpRight
                size={19}
                className="transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
              />
            </Link>
          </div>

          {/* FILTERS */}
          <div className="mb-9 flex flex-wrap gap-2">
            {filters.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full px-5 py-2.5 text-sm font-semibold transition duration-200 ${
                  selectedCategory === category
                    ? 'bg-gray-900 text-white shadow-md dark:bg-white dark:text-gray-900'
                    : 'border border-gray-200 bg-white text-gray-600 hover:border-indigo-300 hover:text-indigo-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:border-indigo-500 dark:hover:text-indigo-400'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* LOADING */}
          {loading && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="animate-pulse overflow-hidden rounded-2xl bg-white dark:bg-gray-800"
                >
                  <div className="aspect-[4/5] bg-gray-200 dark:bg-gray-700" />
                  <div className="space-y-3 p-5">
                    <div className="h-4 w-3/4 rounded bg-gray-200 dark:bg-gray-700" />
                    <div className="h-4 w-1/2 rounded bg-gray-200 dark:bg-gray-700" />
                    <div className="h-10 rounded bg-gray-200 dark:bg-gray-700" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center dark:border-red-900 dark:bg-red-950/30">
              <p className="font-semibold text-red-700 dark:text-red-400">
                Unable to load products
              </p>
              <p className="mt-2 text-sm text-red-600 dark:text-red-300">
                {error}
              </p>
            </div>
          )}

          {/* PRODUCT GRID */}
          {!loading && !error && (
            <>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAddToCart={(productId) => addToCart(productId)}
                  />
                ))}
              </div>

              {filteredProducts.length === 0 && (
                <div className="rounded-2xl border border-dashed border-gray-300 py-16 text-center dark:border-gray-700">
                  <ShoppingBag
                    size={32}
                    className="mx-auto mb-4 text-gray-400"
                  />
                  <p className="font-semibold text-gray-700 dark:text-gray-200">
                    No products found
                  </p>
                  <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                    Try selecting another category.
                  </p>
                  <button
                    onClick={() => setSelectedCategory('All')}
                    className="mt-5 font-semibold text-indigo-600 hover:text-indigo-800 dark:text-indigo-400"
                  >
                    Show featured products
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="relative isolate overflow-hidden bg-[#111426] px-6 py-24 text-center text-white">
        <div className="absolute -left-32 -top-40 -z-10 h-96 w-96 rounded-full bg-indigo-600/30 blur-[100px]" />
        <div className="absolute -bottom-40 -right-20 -z-10 h-96 w-96 rounded-full bg-purple-600/20 blur-[100px]" />

        <div className="mx-auto max-w-3xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-indigo-200">
            <Sparkles size={15} />
            Your next discovery starts here
          </div>

          <h2 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Great finds are
            <br />
            <span className="bg-gradient-to-r from-indigo-300 to-purple-400 bg-clip-text text-transparent">
              just a click away.
            </span>
          </h2>

          <p className="mx-auto mt-6 max-w-xl leading-8 text-gray-400">
            Explore the collection, discover something different,
            and find products you'll love having in your everyday life.
          </p>

          <Link
            to="/products"
            className="group mt-9 inline-flex items-center gap-3 rounded-xl bg-white px-8 py-4 font-bold text-gray-900 shadow-xl transition duration-300 hover:-translate-y-1 hover:bg-indigo-50"
          >
            Start Shopping
            <ArrowRight
              size={19}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>
      </section>
    </main>
  );
}
