export type Locale = 'ar' | 'en';

export type ProductCategory = 'zikr-ring' | 'qwatch' | 'accessory';

export type CategorySlug = 'watches' | 'tasbih-rings' | 'other-accessories';

export type AvailabilityStatus = 'in-stock' | 'low-stock' | 'coming-soon';

export interface LocalizedText {
  ar: string;
  en: string;
}

export interface ProductVariant {
  id: string;
  sku: string;
  colorName: LocalizedText;
  colorHex: string;
  priceEgp: number;
  compareAtEgp?: number;
  image: string;
  imageStyle: 'png-cutout' | 'editorial';
  tintClass?: string;
  availability: AvailabilityStatus;
  ringSizes?: number[];
}

export interface ProductSpecItem {
  label: LocalizedText;
  value: LocalizedText;
}

export interface ProductFeatureStory {
  id: string;
  kicker: LocalizedText;
  title: LocalizedText;
  description: LocalizedText;
  image: string;
  imageStyle: 'editorial' | 'png-cutout';
  tone?: 'light' | 'dark';
}

export interface ProductExperienceChapter {
  id: string;
  layout: 'split-dark' | 'split-light' | 'full-dark' | 'centered-dark' | 'ambient-dark' | 'ambient-light';
  kicker: LocalizedText;
  title: LocalizedText;
  body: LocalizedText;
  image: string;
  alt: LocalizedText;
  metric?: LocalizedText;
  reverse?: boolean;
  filmCaption?: LocalizedText;
  /** Darkening layer over the chapter image/video, 0-100 (100 = solid black). */
  dimOpacity?: number;
}

export interface ProductFaqItem {
  question: LocalizedText;
  answer: LocalizedText;
}

export type SpecGroupIcon =
  | 'layers'
  | 'monitor'
  | 'compass'
  | 'battery'
  | 'shield'
  | 'smartphone'
  | 'package'
  | 'sparkles';

export interface SpecCategoryGroup {
  id: string;
  icon: SpecGroupIcon;
  title: LocalizedText;
  items: ProductSpecItem[];
}

export interface Product {
  id: string;
  slug: string;
  category: ProductCategory;
  featured: boolean;
  code: string;
  storyRoute?: RoutePath;
  name: LocalizedText;
  tagline: LocalizedText;
  shortDescription: LocalizedText;
  editorialIntro: LocalizedText;
  badge?: LocalizedText;
  variants: ProductVariant[];
  gallery: Array<{
    src: string;
    alt: LocalizedText;
    style: 'editorial' | 'png-cutout';
  }>;
  highlights: Array<{
    label: LocalizedText;
    value: LocalizedText;
  }>;
  featureStories: ProductFeatureStory[];
  experienceChapters?: ProductExperienceChapter[];
  experienceClosingTitle?: LocalizedText;
  experienceClosingBody?: LocalizedText;
  specs: ProductSpecItem[];
  specGroups?: SpecCategoryGroup[];
  inTheBox: LocalizedText[];
  /** Image shown beside the "In the Box" list on the product page. */
  inTheBoxImage?: string;
  /** Darkening layer over the product hero image/video, 0-100 (100 = solid black). */
  heroDimOpacity?: number;
  compatibleAccessoryIds: string[];
  relatedProductIds: string[];
  faqs: ProductFaqItem[];
  comparisonData?: {
    display: LocalizedText;
    battery: LocalizedText;
    prayerReminders: LocalizedText;
    qiblaCompass: LocalizedText;
    tasbihCounter: LocalizedText;
    healthTracking: LocalizedText;
    waterResistance: LocalizedText;
    companionApp: LocalizedText;
    idealFor: LocalizedText;
  };
  isDemoPricing?: boolean;
}

export interface CartItem {
  key: string;
  productId: string;
  variantId: string;
  quantity: number;
  ringSize?: number;
  unitPriceEgp: number;
}

export interface GovernorateRate {
  id: string;
  name: LocalizedText;
  region: LocalizedText;
  /** Configured frontend placeholder rate pending live courier API integration */
  shippingRateEgp: number;
  estimatedDays: LocalizedText;
  isConfiguredDemoRate: true;
}

export type OrderStatus =
  | 'confirmed'
  | 'preparing'
  | 'dispatched'
  | 'out-for-delivery'
  | 'delivered';

export interface OrderCustomerDetails {
  fullName: string;
  phone: string;
  governorateId: string;
  address: string;
  notes?: string;
}

export interface OrderLineSnapshot {
  key: string;
  productId: string;
  productSlug: string;
  productName: LocalizedText;
  variantId: string;
  variantLabel: LocalizedText;
  image: string;
  quantity: number;
  unitPriceEgp: number;
  ringSize?: number;
}

export interface OrderRecord {
  orderNumber: string;
  createdAtIso: string;
  status: OrderStatus;
  paymentMethod: 'cod';
  customer: OrderCustomerDetails;
  governorateName: LocalizedText;
  estimatedDays: LocalizedText;
  items: OrderLineSnapshot[];
  subtotalEgp: number;
  shippingEgp: number;
  totalEgp: number;
  isDemoRecord: boolean;
  timeline: Array<{
    status: OrderStatus;
    timestampIso?: string;
    completed: boolean;
    note?: LocalizedText;
  }>;
}

export interface CategoryDefinition {
  id: CategorySlug;
  slug: CategorySlug;
  code: string;
  tone: 'dark' | 'light' | 'sand';
  heroImage: string;
  /** Category hero media list (images/videos). They show one after another. `heroImage` keeps the first item. */
  heroMedia?: string[];
  heroObjectPosition?: string;
  /** Image framing: horizontal focus 0-100 (0 = left, 100 = right). */
  heroFocusX?: number;
  /** Image framing: vertical focus 0-100 (0 = top, 100 = bottom). */
  heroFocusY?: number;
  /** Image zoom scale (1 = normal, up to 4). */
  heroZoom?: number;
  /** Darkening layer over the category hero image/video, 0-100 (100 = solid black). */
  heroDimOpacity?: number;
  secondaryImage?: string;
  /** Optional showcase media. The first item is also stored in secondaryImage. */
  secondaryMedia?: string[];
  name: LocalizedText;
  eyebrow: LocalizedText;
  headline: LocalizedText;
  description: LocalizedText;
  editorialChapter?: {
    kicker: LocalizedText;
    title: LocalizedText;
    body: LocalizedText;
  };
  emptyState?: {
    kicker: LocalizedText;
    title: LocalizedText;
    body: LocalizedText;
    hint: LocalizedText;
  };
  /** Product slugs belonging to this category. Empty array renders the prepared empty state automatically. */
  productSlugs: string[];
}

export type RoutePath =
  | { name: 'home' }
  | { name: 'category'; slug: CategorySlug }
  | { name: 'zikr-ring' }
  | { name: 'qwatch' }
  | { name: 'ecosystem' }
  | { name: 'shop'; category?: ProductCategory | 'all' }
  | { name: 'buy'; slug: string }
  | { name: 'product'; slug: string }
  | { name: 'compare' }
  | { name: 'cart' }
  | { name: 'checkout' }
  | { name: 'confirmation'; orderNumber: string }
  | { name: 'tracking'; orderNumber?: string }
  | { name: 'about' }
  | { name: 'support'; section?: 'faq' | 'contact' | 'shipping' }
  | { name: 'search'; query?: string }
  | { name: 'policy'; type: 'privacy' | 'terms' | 'shipping-returns' }
  | { name: 'admin' };
