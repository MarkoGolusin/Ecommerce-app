
import { useEffect, useState } from 'react';
import { ArrowLeft, Minus, Plus, ShoppingBag, Star } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

import { productApi } from '../services/api';
import type { Product } from '../types/product';
import { useCart } from '../context/CartContext';


export default function ProductDetailsPage() {
  const { addToCart } = useCart();
  const { id } = useParams<{ id: string }>();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function fetchProduct() {
      try {
        setLoading(true);
        setError(null);
        setProduct(null);

        const productId = Number(id);

        if (!Number.isInteger(productId) || productId <= 0) {
          throw new Error('Invalid product ID.');
        }

        const data = await productApi.getById(productId);

        if (!cancelled) {
          setProduct(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Failed to load product.',
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchProduct();

    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    setQuantity(1);
    setSelectedImage(0);
  }, [id]);

  if (loading) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
        <h1 className="text-3xl font-bold text-gray-900">
          {error === 'Product not found'
            ? 'Product Not Found'
            : 'Unable to Load Product'}
        </h1>

        <p className="mt-3 text-gray-500">
          {error || 'The product could not be found.'}
        </p>

        <Link
          to="/products"
          className="mt-6 rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700"
        >
          Browse Products
        </Link>
      </main>
    );
  }

  const images = product.images?.length
    ? product.images
    : [product.image];

 const handleAddToCart = async () => {
  try {
    await addToCart(product.id, quantity);
  } catch (err) {
    console.error('Failed to add product to cart:', err);
  }
};

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-6 py-12">
      <Link
        to="/products"
        className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-indigo-600"
      >
        <ArrowLeft size={18} />
        Back to Products
      </Link>

      <div className="grid gap-12 lg:grid-cols-2">
        {/* Product images */}
        <div>
          <div className="overflow-hidden rounded-2xl bg-gray-100">
            <img
              src={images[selectedImage]}
              alt={product.name}
              className="aspect-square w-full object-cover"
            />
          </div>

          {images.length > 1 && (
            <div className="mt-4 grid grid-cols-4 gap-4">
              {images.map((image, index) => (
                <button
                  key={image}
                  onClick={() => setSelectedImage(index)}
                  className={`overflow-hidden rounded-xl border-2 ${
                    selectedImage === index
                      ? 'border-indigo-600'
                      : 'border-transparent'
                  }`}
                >
                  <img
                    src={image}
                    alt={`${product.name} view ${index + 1}`}
                    className="aspect-square w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product information */}
        <div className="flex flex-col">
          <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
            {product.category}
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-5 flex items-center gap-2">
            <div className="flex items-center gap-1 text-yellow-400">
              <Star size={18} className="fill-current" />
              <span className="font-semibold text-gray-800">
                {product.rating}
              </span>
            </div>

            <span className="text-sm text-gray-400">
              ({product.reviews} reviews)
            </span>
          </div>

          <div className="mt-7 flex items-center gap-3">
            <span className="text-3xl font-bold text-gray-900">
              ${product.price.toFixed(2)}
            </span>

            {product.originalPrice && (
              <>
                <span className="text-lg text-gray-400 line-through">
                  ${product.originalPrice.toFixed(2)}
                </span>

                <span className="rounded-full bg-red-50 px-3 py-1 text-sm font-semibold text-red-600">
                  Sale
                </span>
              </>
            )}
          </div>

          <div className="my-8 border-t border-gray-100" />

          <h2 className="text-lg font-semibold text-gray-900">
            Product Description
          </h2>

          <p className="mt-3 leading-7 text-gray-600">
            {product.description}
          </p>

          <div className="my-8 border-t border-gray-100" />

          {/* Quantity */}
          <div>
            <h2 className="mb-3 font-semibold text-gray-900">
              Quantity
            </h2>

            <div className="inline-flex items-center rounded-lg border border-gray-200">
              <button
                onClick={() =>
                  setQuantity((current) => Math.max(1, current - 1))
                }
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
                className="p-3 text-gray-600 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Minus size={17} />
              </button>

              <span className="min-w-10 text-center font-semibold text-gray-900">
                {quantity}
              </span>

              <button
                onClick={() =>
                  setQuantity((current) => Math.min(99, current + 1))
                }
                disabled={quantity >= 99}
                aria-label="Increase quantity"
                className="p-3 text-gray-600 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Plus size={17} />
              </button>
            </div>
          </div>

          {/* Add to cart */}
          <button
            onClick={handleAddToCart}
            className="mt-8 flex w-full items-center justify-center gap-3 rounded-xl bg-indigo-600 px-6 py-4 font-semibold text-white transition hover:bg-indigo-700"
          >
            <ShoppingBag size={20} />
            Add {quantity} to Cart
          </button>

          <p className="mt-4 text-center text-sm text-gray-400">
            Product ID: {product.id}
          </p>
        </div>
      </div>
    </main>
  );
}
