import { siteConfig } from '../config/siteConfig';
import type { CartItem, Product } from '../types';

export function formatNaira(price: number | null): string {
  if (price === null || price === undefined || !Number.isFinite(price)) {
    return 'Contact for price';
  }
  return `₦${price.toLocaleString('en-NG')}`;
}

export function formatCartItemSubtotal(price: number | null, quantity: number): string {
  if (price === null || price === undefined || !Number.isFinite(price)) {
    return 'Price: to be confirmed';
  }
  const safeQty = Number.isFinite(quantity) && quantity > 0 ? quantity : 1;
  return formatNaira(price * safeQty);
}

export function formatCartTotal(items: CartItem[], total: number): string {
  const hasUnpriced = items.some(
    (item) =>
      item.product.price === null ||
      item.product.price === undefined ||
      !Number.isFinite(item.product.price),
  );
  const safeTotal = Number.isFinite(total) ? total : 0;

  if (!hasUnpriced) {
    return formatNaira(safeTotal);
  }
  if (safeTotal === 0) {
    return 'Price: to be confirmed';
  }
  return `${formatNaira(safeTotal)} (+ unpriced items to be confirmed)`;
}

export function buildWhatsAppUrl(message: string): string {
  const cleanNumber = siteConfig.whatsappNumber.replace(/[^0-9]/g, '');
  const targetNumber = cleanNumber || siteConfig.whatsappNumber;
  return `https://wa.me/${targetNumber}?text=${encodeURIComponent(message)}`;
}

export function buildProductInquiryMessage(product: Product): string {
  const priceLabel = formatNaira(product.price);
  return `Hi Flowbell, I'm interested in ${product.name} (${priceLabel})`;
}

export interface CustomerDetails {
  name: string;
  phone: string;
  address: string;
  note?: string;
}

export function buildCheckoutOrderMessage(
  items: CartItem[],
  total: number,
  customer: CustomerDetails,
): string {
  const lines = [
    '*NEW ORDER — FLOWBELL*',
    '',
    '*Items:*',
    ...items.map((item, idx) => {
      const subtotalLabel = formatCartItemSubtotal(item.product.price, item.quantity);
      return `${idx + 1}. ${item.product.name} x ${item.quantity} — ${subtotalLabel}`;
    }),
    '',
    `*Order Total:* ${formatCartTotal(items, total)}`,
    '',
    '*Customer Details:*',
    `Name: ${customer.name.trim()}`,
    `Phone: ${customer.phone.trim()}`,
    `Delivery Address: ${customer.address.trim()}`,
  ];

  if (customer.note && customer.note.trim().length > 0) {
    lines.push(`Note: ${customer.note.trim()}`);
  }

  return lines.join('\n');
}
