import { Heart, ShoppingBag, Star } from 'lucide-react';
import type { Product } from '../../types/product';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
}

export default function ProductCard({
  product,
  onAddToCart,
}: ProductCardProps) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-gray-100 bg-white transition hover:-translate-y-1 hover:shadow-lg">
      {/* Product image */}
      <div className="relative aspect-square overflow-hidden bg-gray-100">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />

        {product.badge && (
          <span className="absolute left-4 top-4 rounded-full bg-indigo-600 px-3 py-1 text-xs font-semibold text-white">
            {product.badge}
          </span>
        )}

        <button
          aria-label={`Add ${product.name} to wishlist`}
          className="absolute right-4 top-4 rounded-full bg-white p-2 text-gray-700 shadow-sm transition hover:text-red-500"
        >
          <Heart size={18} />
        </button>
      </div>

      {/* Product information */}
      <div className="p-5">
        <p className="mb-2 text-xs font-medium uppercase tracking-wider text-gray-400">
          {product.category}
        </p>

        <h3 className="mb-3 font-semibold text-gray-900">
          {product.name}
        </h3>

        <div className="mb-4 flex items-center gap-1 text-sm">
          <Star size={15} className="fill-yellow-400 text-yellow-400" />
          <span className="font-medium text-gray-700">{product.rating}</span>
          <span className="text-gray-400">({product.reviews} reviews)</span>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-lg font-bold text-gray-900">
              ${product.price.toFixed(2)}
            </span>

            {product.originalPrice && (
              <span className="text-sm text-gray-400 line-through">
                ${product.originalPrice.toFixed(2)}
              </span>
            )}
          </div>

          <button
            onClick={() => onAddToCart(product)}
            aria-label={`Add ${product.name} to cart`}
            className="rounded-lg bg-indigo-600 p-3 text-white transition hover:bg-indigo-700"
          >
            <ShoppingBag size={18} />
          </button>
        </div>
      </div>
    </article>
  );
}