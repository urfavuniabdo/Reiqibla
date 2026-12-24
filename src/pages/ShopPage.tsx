import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ProductCategory } from '../types/store';
import { useApp } from '../context/AppContext';
import { useCms } from '../context/CmsContext';
import { formatCurrency, t } from '../utils/format';
import { Reveal } from '../components/Reveal';
import { MediaThumb } from '../components/MediaThumb';
import { firstImageUrl, mediaListFrom } from '../utils/media';
import { categoryFrame, frameStyle } from '../utils/imageFrame';

interface ShopPageProps {
  initialCategory?: ProductCategory | 'all';
}

/**
 * Editorial 3-category Shop Hub inspired by Apple's collection navigation.
 * Strictly displays the three official iQibla categories:
 * Watches, Tasbih Rings, and Other Accessories (prepared empty state).
 */
export function ShopPage({ initialCategory: _ }: ShopPageProps) {
  const { locale, isRtl, ui, navigate } = useApp();
  const { visibleCategories, getProductsForCategory } = useCms();
  const Chevron = isRtl ? ChevronLeft : ChevronRight;

  return (
    <div className="bg-[#FFFFFF] text-[#0C141C] min-h-screen pt-[52px] animate-page-enter">
      {/* Editorial Shop Header */}
      <section className="max-w-[1160px] mx-auto px-6 md:px-8 pt-10 pb-8 md:pt-12 md:pb-10 flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#0C141C]/[0.08]">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#A9761C] mb-2.5">
            {ui.categoriesUi.shopEyebrow}
          </p>
          <h1 className="font-editorial text-[clamp(2.25rem,4.4vw,3.6rem)] leading-[1.06] text-[#0C141C] text-balance">
            {ui.categoriesUi.shopTitle}
          </h1>
          <p className="mt-3 text-base text-[#6E6A66] leading-relaxed text-pretty">
            {ui.categoriesUi.shopSubtitle}
          </p>
        </div>
      </section>

      {/* Three Full-Width Alternating Category Showcase Panels */}
      <section className="max-w-[1160px] mx-auto px-6 md:px-8 py-10 md:py-12 space-y-10 md:space-y-14">
        {visibleCategories.map((category, index) => {
          const catProducts = getProductsForCategory(category);
          const isDark = category.tone === 'dark';
          const isEmpty = catProducts.length === 0;
          const reverse = index % 2 === 1;

          return (
            <Reveal
              key={category.id}
              className={`group rounded-[32px] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch ${
                isDark
                  ? 'bg-[#0C141C] text-white border border-white/[0.08]'
                  : category.tone === 'sand'
                    ? 'bg-[#F2F2F2] text-[#0C141C] border border-[#0C141C]/[0.06]'
                    : 'bg-white text-[#0C141C] border border-[#0C141C]/[0.07]'
              }`}
            >
              {/* Visual Side */}
              <div
                className={`lg:col-span-7 relative min-h-[300px] md:min-h-[420px] overflow-hidden ${
                  reverse ? 'lg:order-2' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => navigate({ name: 'category', slug: category.slug })}
                  className="block w-full h-full focus-visible:outline-offset-[-2px]"
                  aria-label={t(category.name, locale)}
                >
                  <MediaThumb
                    src={firstImageUrl(mediaListFrom(category.heroImage, category.heroMedia), category.heroImage)}
                    alt={t(category.name, locale)}
                    style={frameStyle(categoryFrame(category))}
                    className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                  />
                </button>
              </div>

              {/* Editorial Copy Side */}
              <div
                className={`lg:col-span-5 p-8 md:p-12 lg:p-14 flex flex-col justify-between gap-8 ${
                  reverse ? 'lg:order-1' : ''
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <span
                      dir="ltr"
                      className={`text-xs font-semibold tracking-[0.18em] uppercase ${
                        isDark ? 'text-[#E3B657]' : 'text-[#A9761C]'
                      }`}
                    >
                      {category.code}
                    </span>
                    <span
                      className={`text-xs tabular-nums ${
                        isDark ? 'text-white/55' : 'text-[#6E6A66]'
                      }`}
                    >
                      {isEmpty
                        ? ui.categoriesUi.inPreparation
                        : catProducts.length === 1
                          ? ui.categoriesUi.itemSingular
                          : `${catProducts.length} ${ui.categoriesUi.itemPlural}`}
                    </span>
                  </div>

                  <h2 className="font-editorial text-[clamp(2rem,3.6vw,3rem)] leading-[1.08]">
                    {t(category.name, locale)}
                  </h2>

                  <p
                    className={`text-[15.5px] leading-relaxed ${
                      isDark ? 'text-white/75' : 'text-[#6E6A66]'
                    }`}
                  >
                    {t(category.description, locale)}
                  </p>
                </div>

                {/* Contained product preview (real products only) + category CTA */}
                <div
                  className={`pt-6 border-t space-y-5 ${
                    isDark ? 'border-white/[0.08]' : 'border-[#0C141C]/[0.08]'
                  }`}
                >
                  {!isEmpty ? (
                    <div className="space-y-2.5">
                      {catProducts.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() =>
                            navigate(p.storyRoute ?? { name: 'product', slug: p.slug })
                          }
                          className={`w-full flex items-center justify-between gap-4 text-sm transition-colors ${
                            isDark
                              ? 'text-white/85 hover:text-[#E3B657]'
                              : 'text-[#0C141C] hover:text-[#A9761C]'
                          }`}
                        >
                          <span className="font-medium truncate">{t(p.name, locale)}</span>
                          <span className="tabular-nums shrink-0 text-xs opacity-80">
                            {formatCurrency(p.variants[0].priceEgp, locale)}
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-[#6E6A66] leading-relaxed">
                      {category.emptyState ? t(category.emptyState.body, locale) : ''}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={() => navigate({ name: 'category', slug: category.slug })}
                    className={`h-11 px-7 rounded-full text-sm font-semibold inline-flex items-center gap-2 transition-colors ${
                      isDark
                        ? 'bg-[#E0AC3E] text-[#05090D] hover:bg-[#E3B657]'
                        : 'bg-[#0C141C] text-white hover:bg-[#1E2B38]'
                    }`}
                  >
                    <span>{ui.categoriesUi.exploreCategory}</span>
                    <Chevron className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </Reveal>
          );
        })}
      </section>
    </div>
  );
}
