import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatCartItemSubtotal, formatCartTotal } from '../utils/format';
import { ProductImage } from './ProductImage';

export function CartDrawer() {
  const {
    items,
    cartCount,
    cartTotal,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();
  const prevTitleRef = useRef<string | null>(null);
  const openedPathRef = useRef<string>('');

  useEffect(() => {
    if (!isCartOpen) return;
    prevTitleRef.current = document.title;
    openedPathRef.current = window.location.pathname + window.location.search;
    document.title = 'Cart | Flowbell';
    return () => {
      const currentRoute = window.location.pathname + window.location.search;
      if (prevTitleRef.current && currentRoute === openedPathRef.current) {
        document.title = prevTitleRef.current;
      }
      prevTitleRef.current = null;
    };
  }, [isCartOpen]);

  useEffect(() => {
    if (!isCartOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCart();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCartOpen, closeCart]);

  if (!isCartOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
    >
      <button
        type="button"
        aria-label="Close cart overlay"
        onClick={closeCart}
        className="fixed inset-0 bg-black/75 backdrop-blur-xs cursor-pointer"
      />

      <aside className="relative z-10 flex h-full w-full sm:max-w-md flex-col sm:border-l border-white/15 bg-charcoal text-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/15 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-yellow" aria-hidden="true" />
            <h2 className="font-heading text-lg font-bold text-white">
              Your Cart ({cartCount})
            </h2>
          </div>

          <button
            type="button"
            onClick={closeCart}
            aria-label="Close cart"
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 text-white/80 hover:border-yellow hover:text-yellow cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <p className="font-heading text-base font-semibold text-white">
                Your cart is empty
              </p>
              <p className="mt-1.5 max-w-xs text-sm text-white/70">
                Add lighting, security cameras, or power products from the shop.
              </p>
              <Link
                to="/shop"
                onClick={closeCart}
                className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-yellow px-6 py-2.5 text-sm font-bold text-black shadow-xs hover:bg-yellow-hover active:bg-yellow-pressed transition-colors"
              >
                Browse Products
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-white/10">
              {items.map(({ product, quantity }) => {
                const lineTotalLabel = formatCartItemSubtotal(product.price, quantity);
                return (
                  <li key={product.id} className="flex gap-3.5 py-4">
                    <Link
                      to={`/product/${product.id}`}
                      onClick={closeCart}
                      className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-white p-1.5"
                    >
                      <ProductImage
                        src={product.image}
                        alt={product.name}
                        className={`h-full w-full rounded ${
                          product.image.includes('placeholder-') ? 'object-cover' : 'object-contain'
                        }`}
                      />
                    </Link>

                    <div className="flex flex-1 flex-col justify-between min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/product/${product.id}`}
                          onClick={closeCart}
                          className="inline-flex min-h-[44px] items-center text-sm font-semibold text-white hover:text-yellow"
                        >
                          {product.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeFromCart(product.id)}
                          aria-label={`Remove ${product.name}`}
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-white/60 hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="mt-2 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center rounded-lg border border-white/15 bg-black">
                          <button
                            type="button"
                            onClick={() => updateQuantity(product.id, quantity - 1)}
                            aria-label={`Decrease quantity of ${product.name}`}
                            className="flex h-11 w-11 items-center justify-center text-white hover:text-yellow cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <span className="min-w-[28px] text-center text-sm font-semibold tabular-nums text-white">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(product.id, quantity + 1)}
                            aria-label={`Increase quantity of ${product.name}`}
                            className="flex h-11 w-11 items-center justify-center text-white hover:text-yellow cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <span className="text-sm font-bold text-yellow tabular-nums">
                          {lineTotalLabel}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-white/15 bg-black px-5 py-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-white/75">Subtotal</span>
              <span className="font-heading text-xl font-bold text-yellow tabular-nums">
                {formatCartTotal(items, cartTotal)}
              </span>
            </div>
            <p className="text-xs text-white/60">
              Complete your order via WhatsApp at checkout.
            </p>

            <div className="grid grid-cols-1 gap-2.5 pt-1">
              <Link
                to="/checkout"
                onClick={closeCart}
                className="flex min-h-[48px] w-full items-center justify-center rounded-lg bg-yellow px-5 py-2.5 text-sm font-bold text-black shadow-xs transition-colors hover:bg-yellow-hover active:bg-yellow-pressed"
              >
                Proceed to Checkout
              </Link>
              <button
                type="button"
                onClick={clearCart}
                className="min-h-[44px] w-full rounded-lg border border-white/20 px-4 py-2 text-xs font-medium text-white/80 hover:border-white/40 hover:text-white cursor-pointer"
              >
                Clear Cart
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
