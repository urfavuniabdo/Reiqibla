import type { OrderRecord } from '../types/store';

/**
 * BACKEND INTEGRATION BOUNDARY
 * ----------------------------
 * No live backend API endpoints are assumed or fabricated.
 * The frontend persists cart items and submitted demo orders in browser localStorage
 * so shoppers can test the full checkout → confirmation → tracking journey locally.
 * Replace these helpers with real API calls when backend documentation is available.
 */
export const INTEGRATION_FLAGS = {
  ordersBackendConnected: false,
  shippingBackendConnected: false,
  newsletterBackendConnected: false,
  contactBackendConnected: false,
  storageKeys: {
    locale: 'iqibla_eg_locale_v1',
    cart: 'iqibla_eg_cart_v1',
    orders: 'iqibla_eg_orders_v1',
    newsletter: 'iqibla_eg_newsletter_v1',
  },
} as const;

/**
 * Optional deterministic sample order for previewing the tracking layout.
 * Clearly marked `isDemoRecord: true` and surfaced only when explicitly looked up
 * or chosen via the Tracking page's quick-sample helper.
 */
export const SAMPLE_TRACKING_ORDER: OrderRecord = {
  orderNumber: 'IQB-DEMO-1042',
  createdAtIso: '2026-12-18T10:30:00.000Z',
  status: 'out-for-delivery',
  paymentMethod: 'cod',
  customer: {
    fullName: 'Demo Preview Order',
    phone: '01000000000',
    governorateId: 'cairo',
    address: 'Sample Delivery Preview — Cairo',
  },
  governorateName: { ar: 'القاهرة', en: 'Cairo' },
  estimatedDays: { ar: '1 – 2 يوم عمل', en: '1–2 business days' },
  items: [
    {
      key: 'zikr-ring-jood-lite::camel::20',
      productId: 'zikr-ring-jood-lite',
      productSlug: 'zikr-ring-jood-lite',
      productName: { ar: 'خاتم جود لايت', en: 'Zikr Ring Jood Lite' },
      variantId: 'camel',
      variantLabel: { ar: 'جملي', en: 'Camel' },
      image: '/src/assets/images/concept_hero_monolith_1797930258001.jpg',
      quantity: 1,
      unitPriceEgp: 1200,
      ringSize: 20,
    },
  ],
  subtotalEgp: 1200,
  shippingEgp: 60,
  totalEgp: 1260,
  isDemoRecord: true,
  timeline: [
    {
      status: 'confirmed',
      timestampIso: '2026-12-18T10:30:00.000Z',
      completed: true,
      note: {
        ar: 'تم تسجيل الطلب بنجاح (معاينة تجريبية)',
        en: 'Order registered (demo preview)',
      },
    },
    {
      status: 'preparing',
      timestampIso: '2026-12-18T14:15:00.000Z',
      completed: true,
      note: {
        ar: 'تم فحص الجهاز وتجهيزه للشحن',
        en: 'Device inspected and prepared for dispatch',
      },
    },
    {
      status: 'dispatched',
      timestampIso: '2026-12-19T09:00:00.000Z',
      completed: true,
      note: {
        ar: 'تم تسليم الشحنة لشركة التوصيل',
        en: 'Handed over to courier',
      },
    },
    {
      status: 'out-for-delivery',
      timestampIso: '2026-12-20T08:40:00.000Z',
      completed: true,
      note: {
        ar: 'الشحنة في طريقها إلى عنوان التوصيل',
        en: 'Courier is on the way to the delivery address',
      },
    },
    {
      status: 'delivered',
      completed: false,
      note: {
        ar: 'الدفع عند الاستلام',
        en: 'Cash on Delivery upon arrival',
      },
    },
  ],
};
