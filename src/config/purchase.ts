/** Official EasyOrders storefront links. "Buy now" opens these pages. */
export const PURCHASE_URLS = {
  watch: 'https://iqibla.myeasyorders.com/products/IQibla-Qwatch-S6-Lite',
  collection: 'https://iqibla.myeasyorders.com/collections/IQibla-products',
} as const;

interface PurchaseSubject {
  category?: string;
  slug?: string;
}

/** Watch products open the watch page; rings and other items open the full collection. */
export function purchaseUrlFor(subject: PurchaseSubject | string): string {
  if (typeof subject === 'string') {
    return subject.toLowerCase().includes('qwatch')
      ? PURCHASE_URLS.watch
      : PURCHASE_URLS.collection;
  }
  const isWatch =
    subject.category === 'qwatch' || (subject.slug ?? '').toLowerCase().includes('qwatch');
  return isWatch ? PURCHASE_URLS.watch : PURCHASE_URLS.collection;
}

/** Opens the external purchase page in a new tab. */
export function openPurchase(subject: PurchaseSubject | string): void {
  window.open(purchaseUrlFor(subject), '_blank', 'noopener,noreferrer');
}
