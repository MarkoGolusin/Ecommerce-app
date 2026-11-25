import { ArrowRight, Truck, ShieldCheck, RotateCcw } from 'lucide-react';
import { useState } from 'react';

import ProductCard from '../components/products/ProductCard';
import { products } from '../data/products';
import type { Product } from '../types/product';

interface HomePageProps {
  onAddToCart: (product: Product) => void;
}

const categories = [
  {
    name: 'Electronics',
    image:
      'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=700',
  },
  {
    name: 'Fashion',
    image:
      'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=700',
  },
  {
    name: 'Accessories',
    image:
      'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=700',
  },
];

export default function HomePage({ onAddToCart }: HomePageProps) {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filteredProducts =
    selectedCategory === 'All'
      ? products
      : products.filter(
          (product) => product.category === selectedCategory,
        );

  return (
    <main>
      {/* Hero */}
      <section className="bg-gray-50">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 md:grid-cols-2 md:py-24">
          <div>
            <span className="mb-5 inline-block rounded-full bg-indigo-100 px-4 py-2 text-sm font-semibold text-indigo-700">
              Your everyday shopping destination
            </span>

            <h1 className="max-w-xl text-4xl font-bold leading-tight tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
              Discover products you'll
              <span className="text-indigo-600"> love.</span>
            </h1>

            <p className="mt-6 max-w-lg text-lg leading-8 text-gray-500">
              Explore a curated collection of quality products.
              Find your favorites and enjoy a simpler shopping experience.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <a
                href="#products"
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700"
              >
                Shop Now <ArrowRight size={19} />
              </a>

              <a
                href="#categories"
                className="rounded-lg border border-gray-300 px-6 py-3 font-semibold text-gray-700 transition hover:border-indigo-600 hover:text-indigo-600"
              >
                Explore Categories
              </a>
            </div>
          </div>

          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200"
              alt="Modern retail store"
              className="h-80 w-full rounded-3xl object-cover shadow-xl md:h-[460px]"
            />

            <div className="absolute -bottom-5 -left-3 rounded-xl bg-white p-5 shadow-lg sm:-left-5">
              <p className="text-sm text-gray-500">Discover something new</p>
              <p className="mt-1 text-xl font-bold text-gray-900">
                Shop your style.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="border-b border-gray-100 bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-10 sm:grid-cols-3">
          <div className="flex items-center gap-4">
            <div className="rounded-full bg-indigo-50 p-3 text-indigo-600">
              <Truck size={24} />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Free Shipping</h3>
              <p className="text-sm text-gray-500">On qualifying orders</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="rounded-full bg-indigo-50 p-3 text-indigo-600">
              <ShieldCheck size={24} />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Secure Payments</h3>
              <p className="text-sm text-gray-500">Protected checkout</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="rounded-full bg-indigo-50 p-3 text-indigo-600">
              <RotateCcw size={24} />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Easy Returns</h3>
              <p className="text-sm text-gray-500">Hassle-free returns</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-10 text-center">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-indigo-600">
            Browse collections
          </p>
          <h2 className="text-3xl font-bold text-gray-900">
            Shop by Category
          </h2>
          <p className="mt-3 text-gray-500">
            Find exactly what you're looking for.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-3">
          {categories.map((category) => (
            <button
              key={category.name}
              onClick={() => {
                setSelectedCategory(category.name);
                document.getElementById('products')?.scrollIntoView({
                  behavior: 'smooth',
                });
              }}
              className="group relative h-64 overflow-hidden rounded-2xl text-left"
            >
              <img
                src={category.image}
                alt={category.name}
                loading="lazy"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
              />

              <div className="absolute inset-0 bg-black/35 transition group-hover:bg-black/50" />

              <span className="absolute bottom-6 left-6 text-2xl font-bold text-white">
                {category.name}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Products */}
      <section id="products" className="bg-gray-50 py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-indigo-600">
                Our selection
              </p>
              <h2 className="text-3xl font-bold text-gray-900">
                Featured Products
              </h2>
              <p className="mt-3 text-gray-500">
                Check out some of our most popular products.
              </p>
            </div>

            <a
              href="/products"
              className="inline-flex items-center gap-2 font-semibold text-indigo-600 hover:text-indigo-800"
            >
              View All Products <ArrowRight size={18} />
            </a>
          </div>

          {/* Category filters */}
          <div className="mb-8 flex flex-wrap gap-3">
            {['All', 'Electronics', 'Fashion', 'Accessories'].map(
              (category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-full px-5 py-2 text-sm font-medium transition ${
                    selectedCategory === category
                      ? 'bg-indigo-600 text-white'
                      : 'border border-gray-200 bg-white text-gray-600 hover:border-indigo-600 hover:text-indigo-600'
                  }`}
                >
                  {category}
                </button>
              ),
            )}
          </div>

          {/* Product grid */}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>

          {filteredProducts.length === 0 && (
            <p className="py-10 text-center text-gray-500">
              No products found in this category.
            </p>
          )}
        </div>
      </section>

      {/* Call to action */}
      <section className="bg-indigo-600 px-6 py-16 text-center text-white">
        <h2 className="text-3xl font-bold">
          Find your next favorite product.
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-indigo-100">
          Explore our collection and discover products that fit your
          everyday needs.
        </p>
        <a
          href="#products"
          className="mt-8 inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 font-semibold text-indigo-700 transition hover:bg-indigo-50"
        >
          Start Shopping <ArrowRight size={19} />
        </a>
      </section>
    </main>
  );
}