import { siteConfig } from '../config/siteConfig';
import type { CartItem, Product } from '../types';

export function formatNaira(price: number | null): string {
  if (price === null || Number.isNaN(price)) {
    return 'Contact for price';
  }
  return `₦${price.toLocaleString('en-NG')}`;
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
      const unitPrice = item.product.price ?? 0;
      const subtotal = unitPrice * item.quantity;
      return `${idx + 1}. ${item.product.name} x ${item.quantity} — ${formatNaira(subtotal)}`;
    }),
    '',
    `*Order Total:* ${formatNaira(total)}`,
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
