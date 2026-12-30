import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import {
  buildCheckoutOrderMessage,
  buildWhatsAppUrl,
  formatCartItemSubtotal,
  formatCartTotal,
  formatNaira,
} from '../utils/format';

export function CheckoutPage() {
  const { items, cartTotal, updateQuantity, removeFromCart, clearCart } = useCart();

  useEffect(() => {
    document.title = 'Cart | Flowbell';
  }, []);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const whatsappUrl = useMemo(() => {
    if (!submittedMessage) return '';
    return buildWhatsAppUrl(submittedMessage);
  }, [submittedMessage]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    if (!name.trim() || !phone.trim() || !address.trim()) {
      setErrorMsg('Please fill in your full name, phone number, and delivery address.');
      return;
    }

    setErrorMsg('');
    const message = buildCheckoutOrderMessage(items, cartTotal, {
      name,
      phone,
      address,
      note,
    });
    setSubmittedMessage(message);

    const link = document.createElement('a');
    link.href = buildWhatsAppUrl(message);
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyOrder = async () => {
    if (!submittedMessage) return;
    try {
      await navigator.clipboard.writeText(submittedMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  if (items.length === 0 && !submittedMessage) {
    return (
      <div className="bg-offwhite text-black">
        <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-yellow text-black shadow-xs">
            <ShoppingBag className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="mt-5 font-heading text-2xl font-bold text-black">
            Your cart is currently empty
          </h1>
          <p className="mt-2 text-sm text-black/70">
            Add products to your cart before proceeding to checkout.
          </p>
          <Link
            to="/shop"
            className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-yellow px-6 py-2.5 text-sm font-bold text-black shadow-xs hover:bg-yellow-hover active:bg-yellow-pressed"
          >
            Browse Shop
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-offwhite text-black">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-12">
        <div className="border-b border-black/10 pb-6">
          <h1 className="font-heading text-3xl font-extrabold text-black">
            WhatsApp Checkout
          </h1>
          <p className="mt-1.5 text-sm text-black/70">
            Enter your delivery details below. Placing your order opens WhatsApp with your itemized
            order ready to send.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Delivery Form or Ready Confirmation */}
          <div className="lg:col-span-7">
            {submittedMessage ? (
              <div className="rounded-2xl border border-black/10 bg-white p-6 sm:p-8 shadow-sm space-y-5">
                <div>
                  <span className="inline-block rounded bg-yellow px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-black">
                    Order Summary Prepared
                  </span>
                  <h2 className="mt-2 font-heading text-2xl font-bold text-black">
                    Complete your order on WhatsApp
                  </h2>
                  <p className="mt-2 text-sm text-black/75">
                    If WhatsApp did not open automatically, click the button below to send your
                    order to Flowbell.
                  </p>
                </div>

                <pre className="whitespace-pre-wrap rounded-xl border border-black/10 bg-offwhite p-4 font-body text-xs leading-relaxed text-black">
                  {submittedMessage}
                </pre>

                <div className="flex flex-col sm:flex-row gap-3">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-1 min-h-[48px] items-center justify-center gap-2 rounded-lg bg-yellow px-6 py-3 text-sm font-bold text-black shadow-xs hover:bg-yellow-hover active:bg-yellow-pressed"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Open WhatsApp to Send Order</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyOrder}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-black/20 bg-white px-5 py-3 text-sm font-semibold text-black hover:bg-yellow-soft cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4 text-black" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" aria-hidden="true" />
                        <span>Copy Order Text</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-black/10 pt-3 text-xs">
                  <button
                    type="button"
                    onClick={() => setSubmittedMessage(null)}
                    className="inline-flex min-h-[44px] items-center text-black/75 hover:text-black underline underline-offset-4 cursor-pointer"
                  >
                    Edit delivery details
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      clearCart();
                      setSubmittedMessage(null);
                    }}
                    className="inline-flex min-h-[44px] items-center text-black/75 hover:text-black underline underline-offset-4 cursor-pointer"
                  >
                    Clear cart after sending
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="rounded-2xl border border-black/10 bg-white p-6 sm:p-8 shadow-sm space-y-5"
              >
                <h2 className="font-heading text-xl font-bold text-black">
                  Delivery Details
                </h2>

                {errorMsg && (
                  <div
                    role="alert"
                    className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900 font-medium"
                  >
                    {errorMsg}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="checkout-name"
                    className="block text-sm font-semibold text-black mb-1.5"
                  >
                    Full Name <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Tunde Adebayo"
                    className="h-12 w-full rounded-lg border border-black/20 bg-offwhite px-3.5 text-base text-black placeholder:text-black/45 focus:border-yellow focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-phone"
                    className="block text-sm font-semibold text-black mb-1.5"
                  >
                    Phone / WhatsApp Number <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 0803 123 4567"
                    className="h-12 w-full rounded-lg border border-black/20 bg-offwhite px-3.5 text-base text-black placeholder:text-black/45 focus:border-yellow focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-address"
                    className="block text-sm font-semibold text-black mb-1.5"
                  >
                    Delivery Address <span aria-hidden="true">*</span>
                  </label>
                  <textarea
                    id="checkout-address"
                    required
                    rows={3}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Street address, landmark, and area"
                    className="w-full rounded-lg border border-black/20 bg-offwhite p-3.5 text-base text-black placeholder:text-black/45 focus:border-yellow focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-note"
                    className="block text-sm font-semibold text-black mb-1.5"
                  >
                    Order Note (Optional)
                  </label>
                  <textarea
                    id="checkout-note"
                    rows={2}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Preferred delivery window or installation question"
                    className="w-full rounded-lg border border-black/20 bg-offwhite p-3.5 text-base text-black placeholder:text-black/45 focus:border-yellow focus:bg-white focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-yellow px-6 py-3 text-base font-bold text-black shadow-xs transition-colors hover:bg-yellow-hover active:bg-yellow-pressed cursor-pointer"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Place Order on WhatsApp</span>
                </button>
              </form>
            )}
          </div>

          {/* Right: Order Summary */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-black/10 bg-white p-6 shadow-sm">
              <h2 className="font-heading text-lg font-bold text-black">
                Order Summary
              </h2>

              <ul className="mt-4 divide-y divide-black/10">
                {items.map(({ product, quantity }) => (
                  <li key={product.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-black truncate">
                        {product.name}
                      </p>
                      <p className="text-xs text-black/65 tabular-nums">
                        {product.price !== null && Number.isFinite(product.price)
                          ? `${formatNaira(product.price)} each`
                          : 'Price: to be confirmed'}
                      </p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                      <div className="inline-flex items-center rounded border border-black/15 bg-offwhite">
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.id, quantity - 1)}
                          aria-label={`Decrease ${product.name}`}
                          className="flex h-11 w-11 items-center justify-center text-black hover:bg-yellow-soft cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <span className="min-w-[26px] text-center text-sm font-semibold tabular-nums text-black">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.id, quantity + 1)}
                          aria-label={`Increase ${product.name}`}
                          className="flex h-11 w-11 items-center justify-center text-black hover:bg-yellow-soft cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span className="min-w-[82px] rounded bg-black px-2.5 py-1 text-right text-xs font-bold text-yellow tabular-nums">
                          {formatCartItemSubtotal(product.price, quantity)}
                        </span>

                        <button
                          type="button"
                          onClick={() => removeFromCart(product.id)}
                          aria-label={`Remove ${product.name}`}
                          className="flex h-11 w-11 items-center justify-center text-black/50 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-4 border-t border-black/10 pt-4 space-y-2">
                <div className="flex items-center justify-between text-sm text-black/70">
                  <span>Delivery Fee</span>
                  <span>Confirmed on WhatsApp</span>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="font-heading text-base font-bold text-black">
                    Items Total
                  </span>
                  <span className="rounded-md bg-black px-3 py-1 font-heading text-xl font-extrabold text-yellow tabular-nums">
                    {formatCartTotal(items, cartTotal)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
