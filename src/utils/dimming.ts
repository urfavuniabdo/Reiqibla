import type { CSSProperties } from 'react';
import type { CmsSection } from '../types/cms';
import type { CategoryDefinition, ProductExperienceChapter } from '../types/store';

/** Colour of the darkening layer drawn over images and videos. */
export const DIM_COLOR = '#05090D';

/** Default dimming percent for the About page hero. */
export const DEFAULT_ABOUT_HERO_DIM = 65;

/** Keeps a dimming percent inside 0-100. 0 = clear media, 100 = solid black. */
export function clampDim(value: number | undefined, fallback = 0): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return Math.round(fallback);
  return Math.round(Math.min(100, Math.max(0, value)));
}

/** Inline style for the darkening layer. */
export function dimStyle(percent: number): CSSProperties {
  return { opacity: clampDim(percent) / 100 };
}

/** Default dimming for a CMS section layout. Light layouts stay clear. */
export function defaultSectionDim(
  layout: CmsSection['layout'],
  tone?: CmsSection['tone']
): number {
  switch (layout) {
    case 'hero-dark':
      return 78;
    case 'ambient-band':
      return 78;
    case 'cta-banner':
      return 75;
    case 'promo-grid-item':
      return tone === 'dark' ? 62 : 0;
    default:
      return 0;
  }
}

/**
 * Resolved dimming value for a CMS section.
 * Supports the legacy `overlayOpacity` / 100 multiplier for sections saved before dimming existed.
 */
export function sectionDim(
  section: Pick<CmsSection, 'layout' | 'tone' | 'dimOpacity' | 'overlayOpacity'>
): number {
  const fallback = defaultSectionDim(section.layout, section.tone);
  if (typeof section.dimOpacity === 'number' && Number.isFinite(section.dimOpacity)) {
    return clampDim(section.dimOpacity, fallback);
  }
  if (typeof section.overlayOpacity === 'number' && Number.isFinite(section.overlayOpacity)) {
    return clampDim((fallback * section.overlayOpacity) / 100, fallback);
  }
  return fallback;
}

export function defaultCategoryHeroDim(tone: CategoryDefinition['tone']): number {
  return tone === 'dark' ? 80 : 0;
}

export function categoryHeroDim(
  category: Pick<CategoryDefinition, 'tone' | 'heroDimOpacity'>
): number {
  return clampDim(category.heroDimOpacity, defaultCategoryHeroDim(category.tone));
}

export function defaultProductHeroDim(heroTone: 'dark' | 'light'): number {
  return heroTone === 'dark' ? 78 : 0;
}

export function productHeroDim(
  product: { heroDimOpacity?: number },
  heroTone: 'dark' | 'light'
): number {
  return clampDim(product.heroDimOpacity, defaultProductHeroDim(heroTone));
}

export function defaultChapterDim(layout: ProductExperienceChapter['layout']): number {
  if (layout === 'full-dark') return 78;
  if (layout === 'ambient-dark' || layout === 'ambient-light') return 80;
  return 0;
}

export function chapterDim(
  chapter: Pick<ProductExperienceChapter, 'layout' | 'dimOpacity'>
): number {
  return clampDim(chapter.dimOpacity, defaultChapterDim(chapter.layout));
}
