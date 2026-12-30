import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
} from 'lucide-react';
import { products } from '../data/products';
import { useCart } from '../context/CartContext';
import {
  buildProductInquiryMessage,
  buildWhatsAppUrl,
  formatNaira,
} from '../utils/format';
import { ProductImage } from '../components/ProductImage';
import { ProductCard } from '../components/ProductCard';

export function ProductDetailPage() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const product = useMemo(
    () => products.find((p) => String(p.id) === String(id)),
    [id],
  );

  useEffect(() => {
    setQuantity(1);
    setJustAdded(false);
  }, [id]);

  useEffect(() => {
    document.title = product
      ? `${product.name} | Flowbell`
      : 'Product Not Found | Flowbell';
  }, [product]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p.category === product.category && p.id !== product.id)
      .slice(0, 4);
  }, [product]);

  if (!product) {
    return (
      <div className="bg-offwhite text-black">
        <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
          <h1 className="font-heading text-2xl font-bold text-black">
            Product not found
          </h1>
          <p className="mt-2 text-base text-black/70">
            The product you are looking for may have been moved or updated.
          </p>
          <Link
            to="/shop"
            className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-yellow px-6 py-2.5 text-sm font-bold text-black shadow-xs hover:bg-yellow-hover active:bg-yellow-pressed"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Shop</span>
          </Link>
        </div>
      </div>
    );
  }

  const isPriced = product.price !== null;
  const hasExplicitStock = typeof product.inStock === 'boolean';
  const isOutOfStock = product.inStock === false;
  const isPlaceholder = product.image.includes('placeholder-');
  const whatsappUrl = buildWhatsAppUrl(buildProductInquiryMessage(product));

  const handleAddToCart = () => {
    addToCart(product, quantity);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1800);
  };

  return (
    <div className="bg-offwhite text-black pb-20 lg:pb-0">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 md:py-12">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-black/65"
        >
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center hover:text-black underline-offset-4 hover:underline"
          >
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            to="/shop"
            className="inline-flex min-h-[44px] items-center hover:text-black underline-offset-4 hover:underline"
          >
            Shop
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            to={`/shop?category=${encodeURIComponent(product.category)}`}
            className="inline-flex min-h-[44px] items-center hover:text-black underline-offset-4 hover:underline"
          >
            {product.category}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-black font-semibold truncate max-w-[180px] sm:max-w-none">
            {product.name}
          </span>
        </nav>

        {/* Main Purchase Module (image on top, details below on mobile) */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12 items-start">
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-black/10 bg-white p-4 sm:p-6 shadow-xs">
              <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-white">
                <ProductImage
                  src={product.image}
                  alt={product.name}
                  loading="eager"
                  className={`h-full w-full ${
                    isPlaceholder ? 'object-cover' : 'object-contain p-4'
                  }`}
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 lg:sticky lg:top-24 rounded-2xl border border-black/10 bg-white p-6 sm:p-8 shadow-sm">
            <div className="flex items-center gap-2.5 text-xs">
              <span className="inline-block rounded bg-yellow-soft px-2.5 py-0.5 font-bold uppercase tracking-wider text-black">
                {product.category}
              </span>
              {hasExplicitStock && (
                <span className="font-semibold text-black/70">
                  {product.inStock ? 'In Stock' : 'Out of Stock'}
                </span>
              )}
            </div>

            <h1 className="mt-3 font-heading text-2xl font-extrabold text-black sm:text-3xl">
              {product.name}
            </h1>

            <div className="mt-4 border-y border-black/10 py-4">
              <span
                className={`inline-block rounded-md px-3 py-1.5 font-heading text-2xl font-extrabold tabular-nums sm:text-3xl ${
                  isPriced ? 'bg-black text-yellow' : 'bg-yellow-soft text-black text-xl sm:text-2xl'
                }`}
              >
                {formatNaira(product.price)}
              </span>
            </div>

            <p className="mt-5 text-base leading-relaxed text-black/80">
              {product.description}
            </p>

            <div className="mt-7 space-y-4">
              {isPriced && (
                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm font-semibold text-black/80">Quantity</span>
                  <div className="inline-flex items-center rounded-lg border border-black/15 bg-offwhite">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="flex h-11 w-11 items-center justify-center text-black hover:bg-yellow-soft cursor-pointer"
                    >
                      <Minus className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <span className="min-w-[36px] text-center text-sm font-bold tabular-nums text-black">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => q + 1)}
                      aria-label="Increase quantity"
                      className="flex h-11 w-11 items-center justify-center text-black hover:bg-yellow-soft cursor-pointer"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                {isPriced && (
                  <button
                    type="button"
                    disabled={isOutOfStock}
                    onClick={handleAddToCart}
                    className="flex flex-1 min-h-[48px] items-center justify-center gap-2 rounded-lg bg-yellow px-6 py-3 text-sm font-bold text-black shadow-xs transition-colors hover:bg-yellow-hover active:bg-yellow-pressed disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
                  >
                    {justAdded ? (
                      <>
                        <Check className="h-4 w-4" aria-hidden="true" />
                        <span>Added to Cart</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                        <span>{isOutOfStock ? 'Out of Stock' : 'Add to Cart'}</span>
                      </>
                    )}
                  </button>
                )}

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex min-h-[48px] items-center justify-center gap-2 rounded-lg px-6 py-3 text-sm font-bold shadow-xs transition-colors whitespace-nowrap ${
                    isPriced
                      ? 'flex-1 border border-black/20 bg-offwhite text-black hover:border-yellow hover:bg-yellow-soft'
                      : 'w-full bg-yellow text-black hover:bg-yellow-hover active:bg-yellow-pressed'
                  }`}
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Order on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products Row */}
        {relatedProducts.length > 0 && (
          <section className="mt-16 border-t border-black/10 pt-10">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <h2 className="font-heading text-xl font-bold text-black sm:text-2xl">
                Related Products
              </h2>
              <Link
                to={`/shop?category=${encodeURIComponent(product.category)}`}
                className="inline-flex min-h-[44px] items-center rounded bg-yellow px-3.5 py-2 text-xs sm:text-sm font-bold text-black hover:bg-yellow-hover whitespace-nowrap"
              >
                More in {product.category}
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
              {relatedProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Sticky Bottom Action Bar on Mobile */}
      <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-black/15 bg-white px-4 pb-[env(safe-area-inset-bottom)] shadow-lg">
        <div className="flex h-[56px] items-center gap-2.5">
          {isPriced && (
            <button
              type="button"
              disabled={isOutOfStock}
              onClick={handleAddToCart}
              className="flex flex-1 min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-yellow px-3 py-2 text-xs sm:text-sm font-bold text-black shadow-xs hover:bg-yellow-hover active:bg-yellow-pressed disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              {justAdded ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  <span>{isOutOfStock ? 'Out of Stock' : 'Add to Cart'}</span>
                </>
              )}
            </button>
          )}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs sm:text-sm font-bold whitespace-nowrap ${
              isPriced
                ? 'flex-1 bg-black text-white hover:bg-charcoal'
                : 'w-full bg-yellow text-black hover:bg-yellow-hover'
            }`}
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Order on WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}
