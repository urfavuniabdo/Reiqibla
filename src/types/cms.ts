import type { CategoryDefinition, LocalizedText, Product } from './store';

export interface CmsTheme {
  obsidian: string;
  obsidianDeep: string;
  obsidianSoft: string;
  gold: string;
  goldHover: string;
  goldInk: string;
  goldLight: string;
  alabaster: string;
  canvas: string;
  sand: string;
  sandDeep: string;
  inkMuted: string;
  inkSubtle: string;
}

export type CmsSectionPageKey =
  | 'home'
  | 'watches'
  | 'tasbih-rings'
  | 'other-accessories'
  | 'ecosystem'
  | 'about';

export type CmsSectionLayout =
  | 'hero-dark'
  | 'split-showcase'
  | 'ambient-band'
  | 'promo-grid-item'
  | 'editorial-text'
  | 'cta-banner';

export interface CmsSectionCta {
  label: LocalizedText;
  targetRoute: string;
  style?: 'primary' | 'secondary' | 'link';
}

export interface CmsSection {
  id: string;
  pageKey: CmsSectionPageKey;
  layout: CmsSectionLayout;
  sortOrder: number;
  visible: boolean;
  tone: 'dark' | 'light' | 'sand' | 'custom';
  bgColor?: string;
  textColor?: string;
  accentColor?: string;
  span?: 'half' | 'full';
  imagePosition?: 'start' | 'end' | 'background';
  eyebrow: LocalizedText;
  headline: LocalizedText;
  body: LocalizedText;
  /** Short tab label (used by the ecosystem page feature tabs). */
  navLabel?: LocalizedText;
  image?: string;
  /** Section media list (images/videos). They show one after another. `image` keeps the first item. */
  media?: string[];
  /** Image framing: horizontal focus 0-100 (0 = left, 100 = right). */
  imageFocusX?: number;
  /** Image framing: vertical focus 0-100 (0 = top, 100 = bottom). */
  imageFocusY?: number;
  /** Image zoom scale (1 = normal, up to 4). */
  imageZoom?: number;
  /** Darkening layer over the section image/video, 0-100 (0 = clear media, 100 = solid black). */
  dimOpacity?: number;
  /** Legacy scrim multiplier, 0-100 (100 = default look). Used only when `dimOpacity` is not set. */
  overlayOpacity?: number;
  imageAlt?: LocalizedText;
  filmCaption?: LocalizedText;
  primaryCta?: CmsSectionCta;
  secondaryCta?: CmsSectionCta;
}

export interface CmsSiteTexts {
  /** Published translations keyed by their path in the storefront copy. */
  copyOverrides?: Record<string, LocalizedText>;
  /** Media used by the About page. An empty list intentionally hides that media. */
  aboutMedia?: CmsAboutMedia;
  /** Darkening layer over the About page hero, 0-100 (100 = solid black). */
  aboutHeroDimOpacity?: number;
  brandName: string;
  brandTagline: LocalizedText;
  brandSubTagline: LocalizedText;
  announcementBar: {
    enabled: boolean;
    text: LocalizedText;
    bgColor: string;
    textColor: string;
  };
  contact: {
    email: string;
    phone: string;
    whatsapp: string;
    instagram: string;
    tiktok: string;
    facebook: string;
  };
  footer: {
    newsletterTitle: LocalizedText;
    newsletterSubtitle: LocalizedText;
    copyright: LocalizedText;
  };
  uiOverrides: {
    homeHeroLearnMore: LocalizedText;
    homeHeroBuy: LocalizedText;
    exploreFinish: LocalizedText;
    codLine: LocalizedText;
  };
}

export interface CmsAboutMedia {
  hero: string[];
  gallery: string[];
}

export interface CmsMediaItem {
  id: string;
  title: string;
  url: string;
  category: 'hero' | 'watch' | 'ring' | 'accessory' | 'editorial' | 'uploaded';
  createdAtIso: string;
}

export interface CmsCategory extends CategoryDefinition {
  sortOrder: number;
  visible: boolean;
}

export interface CmsProduct extends Product {
  sortOrder: number;
  visible: boolean;
}

export interface CmsState {
  version: number;
  updatedAtIso: string;
  theme: CmsTheme;
  siteTexts: CmsSiteTexts;
  categories: CmsCategory[];
  products: CmsProduct[];
  sections: CmsSection[];
  media: CmsMediaItem[];
}

export type CmsAuthMode = 'api' | 'local-preview';

export interface CmsSession {
  token: string;
  email: string;
  displayName: string;
  role: 'Admin';
  expiresAtIso: string;
}
