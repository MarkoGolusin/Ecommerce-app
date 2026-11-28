
import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  ShieldCheck,
  Truck,
  Heart,
  ArrowRight,
} from 'lucide-react';

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-white">
      {/* Hero */}
      <section className="bg-gray-50 px-6 py-20">
        <div className="mx-auto max-w-4xl text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-indigo-600">
            About Us
          </p>

          <h1 className="mt-4 text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
            Shopping made simple with ShopTest
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-gray-600">
            ShopTest brings together fashion, electronics and everyday
            accessories in one convenient place. Our goal is to make
            discovering and shopping for products simple and enjoyable.
          </p>

          <Link
            to="/products"
            className="mt-8 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700"
          >
            Explore Products
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Mission */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="grid items-center gap-12 md:grid-cols-2">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-indigo-600">
              Our Mission
            </p>

            <h2 className="mt-3 text-3xl font-bold text-gray-900">
              A better way to shop online
            </h2>

            <p className="mt-6 leading-7 text-gray-600">
              We believe online shopping should be straightforward.
              ShopTest is designed to help customers browse different
              product categories, compare products and find what they need
              through a clean and easy-to-use shopping experience.
            </p>

            <p className="mt-4 leading-7 text-gray-600">
              From browsing products to managing a shopping cart, every
              part of the experience is designed with convenience in mind.
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl">
            <img
              src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1000"
              alt="Modern retail store"
              className="h-full min-h-80 w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-gray-50 px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900">
              What ShopTest offers
            </h2>

            <p className="mt-4 text-gray-600">
              Everything you need for a convenient shopping experience.
            </p>
          </div>

          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: ShoppingBag,
                title: 'Product Variety',
                description: 'Explore products across multiple categories.',
              },
              {
                icon: ShieldCheck,
                title: 'Simple Experience',
                description: 'Browse and manage your shopping with ease.',
              },
              {
                icon: Truck,
                title: 'Convenient Shopping',
                description: 'Keep your selected products organized in one cart.',
              },
              {
                icon: Heart,
                title: 'Customer Focus',
                description: 'An experience designed around customer convenience.',
              },
            ].map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="rounded-xl bg-white p-7 text-center shadow-sm"
                >
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
                    <Icon size={26} />
                  </div>

                  <h3 className="mt-5 font-bold text-gray-900">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-6 text-gray-600">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
