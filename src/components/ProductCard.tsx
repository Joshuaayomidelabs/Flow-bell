import { Link } from 'react-router-dom';
import { MessageCircle, ShoppingBag } from 'lucide-react';
import type { Product } from '../types';
import { useCart } from '../context/CartContext';
import {
  buildProductInquiryMessage,
  buildWhatsAppUrl,
  formatNaira,
} from '../utils/format';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();
  const isPriced = product.price !== null;
  const whatsappUrl = buildWhatsAppUrl(buildProductInquiryMessage(product));
  const hasExplicitStock = typeof product.inStock === 'boolean';
  const isOutOfStock = product.inStock === false;
  const isPlaceholder = product.image.includes('placeholder-');

  return (
    <article className="group flex flex-col justify-between rounded-xl border border-black/10 bg-white p-2.5 sm:p-3.5 text-black shadow-xs transition-all duration-200 hover:border-yellow hover:shadow-md">
      <div>
        <Link
          to={`/product/${product.id}`}
          className="block overflow-hidden rounded-lg bg-white"
        >
          <div className="aspect-[4/3] w-full overflow-hidden">
            <ProductImage
              src={product.image}
              alt={product.name}
              loading="lazy"
              className={`h-full w-full transition-transform duration-300 ease-out group-hover:scale-105 ${
                isPlaceholder ? 'object-cover' : 'object-contain p-2'
              }`}
            />
          </div>
        </Link>

        <div className="mt-3 px-0.5 sm:px-1">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <span className="inline-block rounded bg-yellow-soft px-2 py-0.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-black">
              {product.category}
            </span>
            {hasExplicitStock && (
              <span className="text-[11px] font-semibold text-black/70">
                {product.inStock ? 'In Stock' : 'Out of Stock'}
              </span>
            )}
          </div>

          <h3 className="mt-1.5 text-sm sm:text-[15px] font-semibold leading-snug text-black">
            <Link
              to={`/product/${product.id}`}
              className="inline-flex min-h-[44px] items-center hover:underline decoration-yellow decoration-2 underline-offset-4 transition-colors"
            >
              {product.name}
            </Link>
          </h3>
        </div>
      </div>

      <div className="mt-2 px-0.5 sm:px-1 pt-2.5 border-t border-black/10">
        <div className="mb-2.5">
          <span
            className={`inline-block rounded px-2 sm:px-2.5 py-1 text-xs sm:text-sm font-bold tabular-nums ${
              isPriced ? 'bg-black text-yellow' : 'bg-yellow-soft text-black'
            }`}
          >
            {formatNaira(product.price)}
          </span>
        </div>

        {isPriced ? (
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={() => addToCart(product, 1)}
            className="flex w-full min-h-[44px] items-center justify-center gap-1.5 sm:gap-2 rounded-lg bg-yellow px-2.5 sm:px-4 py-2.5 text-xs sm:text-sm font-bold text-black shadow-xs transition-colors hover:bg-yellow-hover active:bg-yellow-pressed disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
          >
            <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{isOutOfStock ? 'Out of Stock' : 'Add to Cart'}</span>
          </button>
        ) : (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full min-h-[44px] items-center justify-center gap-1.5 sm:gap-2 rounded-lg border border-yellow bg-yellow-soft px-2.5 sm:px-4 py-2.5 text-xs sm:text-sm font-bold text-black shadow-xs transition-colors hover:bg-yellow active:bg-yellow-pressed whitespace-nowrap"
          >
            <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Ask on WhatsApp</span>
          </a>
        )}
      </div>
    </article>
  );
}
