import type {
  CartItem,
  GovernorateRate,
  OrderCustomerDetails,
  OrderRecord,
  Product,
  ProductCategory,
} from '../types/store';
import { SHIPPING_CONFIG } from '../config/shipping';

export interface ProductFilterOptions {
  category?: ProductCategory | 'all';
  query?: string;
  colorHex?: string | null;
  onlyInStock?: boolean;
  maxPrice?: number | null;
  sort?: 'featured' | 'price-asc' | 'price-desc';
}

export function makeCartKey(
  productId: string,
  variantId: string,
  ringSize?: number,
  bundleConfig?: { ringVariantId: string; watchVariantId: string }
): string {
  const parts = [productId, variantId];
  if (ringSize !== undefined) {
    parts.push(`s${ringSize}`);
  }
  if (bundleConfig) {
    parts.push(`b-${bundleConfig.ringVariantId}-${bundleConfig.watchVariantId}`);
  }
  return parts.join('::');
}

export function addOrIncrementCartItem(items: CartItem[], incoming: CartItem): CartItem[] {
  const existingIndex = items.findIndex((item) => item.key === incoming.key);
  if (existingIndex === -1) {
    return [...items, { ...incoming, quantity: Math.max(1, incoming.quantity) }];
  }
  return items.map((item, idx) =>
    idx === existingIndex ? { ...item, quantity: item.quantity + Math.max(1, incoming.quantity) } : item
  );
}

export function updateCartItemQuantity(items: CartItem[], key: string, nextQuantity: number): CartItem[] {
  if (nextQuantity <= 0) {
    return items.filter((item) => item.key !== key);
  }
  return items.map((item) => (item.key === key ? { ...item, quantity: Math.min(20, nextQuantity) } : item));
}

export function calculateCartCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function calculateSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.unitPriceEgp * item.quantity, 0);
}

export function calculateShippingCost(
  subtotalEgp: number,
  governorate: GovernorateRate | null | undefined,
  freeThresholdEgp: number = SHIPPING_CONFIG.freeShippingThresholdEgp
): number {
  if (subtotalEgp <= 0 || !governorate) {
    return 0;
  }
  if (freeThresholdEgp > 0 && subtotalEgp >= freeThresholdEgp) {
    return 0;
  }
  return governorate.shippingRateEgp;
}

export function calculateOrderTotals(
  items: CartItem[],
  governorate: GovernorateRate | null | undefined,
  freeThresholdEgp: number = SHIPPING_CONFIG.freeShippingThresholdEgp
) {
  const subtotalEgp = calculateSubtotal(items);
  const shippingEgp = calculateShippingCost(subtotalEgp, governorate, freeThresholdEgp);
  const totalEgp = subtotalEgp + shippingEgp;
  return { subtotalEgp, shippingEgp, totalEgp };
}

export function calculateBundleSavings(
  standalonePrices: number[],
  bundlePriceEgp: number
): { combinedStandalone: number; savingsEgp: number } {
  const combinedStandalone = standalonePrices.reduce((acc, p) => acc + p, 0);
  const savingsEgp = Math.max(0, combinedStandalone - bundlePriceEgp);
  return { combinedStandalone, savingsEgp };
}

/**
 * Validates Egyptian mobile phone numbers (010, 011, 012, 015 followed by 8 digits).
 * Accepts optional leading +20 or spaces/dashes.
 */
export function isValidEgyptianPhone(rawPhone: string): boolean {
  const cleaned = rawPhone.replace(/[\s\-()]/g, '');
  const normalized = cleaned.startsWith('+20')
    ? `0${cleaned.slice(3)}`
    : cleaned.startsWith('0020')
      ? `0${cleaned.slice(4)}`
      : cleaned.startsWith('20') && cleaned.length === 12
        ? `0${cleaned.slice(2)}`
        : cleaned;
  return /^01[0125]\d{8}$/.test(normalized);
}

export function normalizeEgyptianPhone(rawPhone: string): string {
  const cleaned = rawPhone.replace(/[\s\-()]/g, '');
  if (cleaned.startsWith('+20')) return `0${cleaned.slice(3)}`;
  if (cleaned.startsWith('0020')) return `0${cleaned.slice(4)}`;
  if (cleaned.startsWith('20') && cleaned.length === 12) return `0${cleaned.slice(2)}`;
  return cleaned;
}

export interface CheckoutValidationErrors {
  fullName?: 'nameRequired';
  phone?: 'phoneInvalid';
  governorateId?: 'govRequired';
  address?: 'addressRequired';
}

export function validateCheckoutForm(details: OrderCustomerDetails): CheckoutValidationErrors {
  const errors: CheckoutValidationErrors = {};
  if (!details.fullName || details.fullName.trim().length < 3) {
    errors.fullName = 'nameRequired';
  }
  if (!isValidEgyptianPhone(details.phone || '')) {
    errors.phone = 'phoneInvalid';
  }
  if (!details.governorateId || details.governorateId.trim().length === 0) {
    errors.governorateId = 'govRequired';
  }
  if (!details.address || details.address.trim().length < 10) {
    errors.address = 'addressRequired';
  }
  return errors;
}

export function generateOrderNumber(now: Date = new Date(), randomSeed?: number): string {
  const yy = String(now.getUTCFullYear()).slice(-2);
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(now.getUTCDate()).padStart(2, '0');
  const rand = randomSeed !== undefined ? Math.floor(randomSeed) : Math.floor(1000 + Math.random() * 9000);
  const suffix = String(rand).padStart(4, '0').slice(-4);
  return `IQB-${yy}${mm}${dd}-${suffix}`;
}

export function filterAndSortProducts(
  products: Product[],
  options: ProductFilterOptions
): Product[] {
  const query = (options.query ?? '').trim().toLowerCase();

  const filtered = products.filter((product) => {
    if (options.category && options.category !== 'all' && product.category !== options.category) {
      return false;
    }
    if (options.colorHex) {
      const hasColor = product.variants.some(
        (v) => v.colorHex.toLowerCase() === options.colorHex!.toLowerCase()
      );
      if (!hasColor) return false;
    }
    if (options.onlyInStock) {
      const hasStock = product.variants.some(
        (v) => v.availability === 'in-stock' || v.availability === 'low-stock'
      );
      if (!hasStock) return false;
    }
    if (options.maxPrice !== null && options.maxPrice !== undefined) {
      const minProductPrice = Math.min(...product.variants.map((v) => v.priceEgp));
      if (minProductPrice > options.maxPrice) return false;
    }
    if (query) {
      const haystack = [
        product.name.ar,
        product.name.en,
        product.code,
        product.tagline.ar,
        product.tagline.en,
        product.shortDescription.ar,
        product.shortDescription.en,
        ...product.variants.flatMap((v) => [v.colorName.ar, v.colorName.en, v.sku]),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  if (options.sort === 'price-asc') {
    sorted.sort(
      (a, b) =>
        Math.min(...a.variants.map((v) => v.priceEgp)) -
        Math.min(...b.variants.map((v) => v.priceEgp))
    );
  } else if (options.sort === 'price-desc') {
    sorted.sort(
      (a, b) =>
        Math.min(...b.variants.map((v) => v.priceEgp)) -
        Math.min(...a.variants.map((v) => v.priceEgp))
    );
  } else {
    sorted.sort((a, b) => Number(b.featured) - Number(a.featured));
  }

  return sorted;
}

export function findOrderByNumber(
  orders: OrderRecord[],
  sampleOrder: OrderRecord,
  input: string
): OrderRecord | null {
  const normalized = input.trim().toUpperCase();
  if (!normalized) return null;
  const localMatch = orders.find((o) => o.orderNumber.toUpperCase() === normalized);
  if (localMatch) return localMatch;
  if (sampleOrder.orderNumber.toUpperCase() === normalized) return sampleOrder;
  return null;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}
