import type { OrderRecord, Product, ProductCategory } from '../types/store';

export interface ProductFilterOptions {
  category?: ProductCategory | 'all';
  query?: string;
  colorHex?: string | null;
  onlyInStock?: boolean;
  maxPrice?: number | null;
  sort?: 'featured' | 'price-asc' | 'price-desc';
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
