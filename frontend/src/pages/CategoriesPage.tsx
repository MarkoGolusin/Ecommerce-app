
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { products } from '../data/products';

const categories = [
  {
    name: 'Electronics',
    description: 'Discover technology and accessories for everyday life.',
    image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=900',
  },
  {
    name: 'Fashion',
    description: 'Explore clothing, footwear and modern styles.',
    image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=900',
  },
  {
    name: 'Accessories',
    description: 'Find practical accessories to complete your everyday look.',
    image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=900',
  },
];

export default function CategoriesPage() {
  return (
    <main className="min-h-screen bg-white">
      {/* Page heading */}
      <section className="bg-gray-50 px-6 py-16 text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-indigo-600">
          Explore ShopTest
        </p>

        <h1 className="mt-3 text-4xl font-bold text-gray-900">
          Shop by Category
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-gray-600">
          Explore our collections and discover products that fit your
          lifestyle.
        </p>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => {
            const count = products.filter(
              (product) => product.category === category.name
            ).length;

            return (
              <Link
                key={category.name}
                to={`/products?category=${encodeURIComponent(category.name)}`}
                className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={category.image}
                    alt={category.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>

                <div className="p-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold text-gray-900">
                      {category.name}
                    </h2>

                    <ArrowRight
                      size={20}
                      className="text-indigo-600 transition group-hover:translate-x-1"
                    />
                  </div>

                  <p className="mt-3 text-sm leading-6 text-gray-600">
                    {category.description}
                  </p>

                  <p className="mt-4 text-sm font-medium text-indigo-600">
                    {count} {count === 1 ? 'product' : 'products'}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </main>
  );
}
