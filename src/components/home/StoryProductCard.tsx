import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, ShoppingBag, Zap } from 'lucide-react';
import type { Product } from '../../types';
import { useCart } from '../../context/CartContext';
import {
  buildProductInquiryMessage,
  buildWhatsAppUrl,
  formatNaira,
} from '../../utils/format';

interface StoryProductCardProps {
  product: Product;
}

export function StoryProductCard({ product }: StoryProductCardProps) {
  const { addToCart, openCart } = useCart();
  const [imgFailed, setImgFailed] = useState(false);

  const isUnpriced = product.price === null || product.price === undefined;
  const priceLabel = formatNaira(product.price);
  const whatsAppUrl = buildWhatsAppUrl(buildProductInquiryMessage(product));

  const handleAddToCart = () => {
    addToCart(product, 1);
    openCart();
  };

  return (
    <div className="w-full max-w-md rounded-xl border border-black/10 bg-white p-3 sm:p-4 text-black shadow-xl">
      <div className="flex items-center gap-3 sm:gap-4">
        <Link
          to={`/product/${product.id}`}
          className="flex h-16 w-16 sm:h-20 sm:w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-offwhite p-1.5"
        >
          {imgFailed ? (
            <Zap className="h-6 w-6 text-black/60" aria-hidden="true" />
          ) : (
            <img
              src={product.image}
              alt={product.name}
              width={160}
              height={160}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="max-h-full max-w-full rounded-md object-contain"
            />
          )}
        </Link>

        <div className="min-w-0 flex-1">
          <Link
            to={`/product/${product.id}`}
            className="block font-home-display text-sm sm:text-base font-bold leading-snug text-black hover:underline line-clamp-2"
          >
            {product.name}
          </Link>
          <p className="mt-1 text-sm sm:text-base font-bold text-black/85 tabular-nums">
            {priceLabel}
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Link
          to={`/product/${product.id}`}
          className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg border border-black/20 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-black transition-colors hover:bg-offwhite focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black whitespace-nowrap"
        >
          View
        </Link>

        {isUnpriced ? (
          <a
            href={whatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] flex-[1.5] items-center justify-center gap-1.5 rounded-lg bg-yellow px-4 py-2 text-xs sm:text-sm font-bold text-black transition-colors hover:bg-yellow-hover active:bg-yellow-pressed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black whitespace-nowrap"
          >
            <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Ask on WhatsApp</span>
          </a>
        ) : (
          <button
            type="button"
            onClick={handleAddToCart}
            className="inline-flex min-h-[44px] flex-[1.5] items-center justify-center gap-1.5 rounded-lg bg-yellow px-4 py-2 text-xs sm:text-sm font-bold text-black transition-colors hover:bg-yellow-hover active:bg-yellow-pressed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black cursor-pointer whitespace-nowrap"
          >
            <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Add to cart</span>
          </button>
        )}
      </div>
    </div>
  );
}
