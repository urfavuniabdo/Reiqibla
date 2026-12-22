import { ChevronLeft, ChevronRight, Layers, Sparkles } from 'lucide-react';
import type { CategorySlug, Product } from '../types/store';
import { useApp } from '../context/AppContext';
import { useCms } from '../context/CmsContext';
import { formatCurrency, t } from '../utils/format';
import { AmbientFilm } from '../components/AmbientFilm';
import { Reveal } from '../components/Reveal';

interface CategoryPageProps {
  slug: CategorySlug;
}

export function CategoryPage({ slug }: CategoryPageProps) {
  const { locale, isRtl, ui, navigate } = useApp();
  const { visibleCategories, getCategoryBySlug, getProductsForCategory } = useCms();
  const Chevron = isRtl ? ChevronLeft : ChevronRight;
  const category = getCategoryBySlug(slug);

  if (!category) {
    return (
      <div className="max-w-[760px] mx-auto px-6 pt-36 pb-24 text-center">
        <h1 className="font-editorial text-4xl text-[#0C141C]">{ui.shop.emptyTitle}</h1>
        <button
          type="button"
          onClick={() => navigate({ name: 'shop', category: 'all' })}
          className="mt-8 h-11 px-7 rounded-full bg-[#0C141C] text-white text-sm font-medium"
        >
          {ui.nav.megaViewAll}
        </button>
      </div>
    );
  }

  const products = getProductsForCategory(category);
  const otherCategories = visibleCategories.filter((c) => c.slug !== category.slug);
  const isDark = category.tone === 'dark';
  const isSand = category.tone === 'sand';

  const openProductStory = (product: Product) => {
    navigate(product.storyRoute ?? { name: 'product', slug: product.slug });
  };

  return (
    <div
      className={`animate-page-enter ${
        isDark
          ? 'bg-[#05090D] text-white'
          : isSand
            ? 'bg-[#FAF9F6] text-[#0C141C]'
            : 'bg-[#FAF9F6] text-[#0C141C]'
      }`}
    >
      {/* ACT 1 — Category Hero (Distinct Mood per Category) */}
      {isDark ? (
        <AmbientFilm
          src={category.heroImage}
          alt={t(category.name, locale)}
          tone="dark"
          objectPosition={category.heroObjectPosition ?? 'object-center'}
          className="min-h-[78vh] md:min-h-[84vh] flex items-center"
          overlayClassName="bg-gradient-to-b from-[#05090D]/78 via-[#05090D]/36 to-[#05090D]/92"
        >
          <div className="max-w-[900px] mx-auto px-6 pt-28 pb-20 text-center flex flex-col items-center justify-center min-h-[78vh] md:min-h-[84vh]">
            <p className="text-xs md:text-[13px] font-semibold tracking-[0.22em] uppercase text-[#DFBD74] mb-4">
              {t(category.eyebrow, locale)}
            </p>
            <h1 className="font-editorial text-[clamp(2.8rem,6.2vw,5.2rem)] leading-[1.04] text-white text-balance">
              {t(category.headline, locale)}
            </h1>
            <p className="mt-5 max-w-xl text-base md:text-lg text-white/78 leading-relaxed">
              {t(category.description, locale)}
            </p>
          </div>
        </AmbientFilm>
      ) : (
        <section className={isSand ? 'bg-[#F2EDE3] pt-[52px]' : 'bg-[#FAF9F6] pt-[52px]'}>
          <div className="max-w-[900px] mx-auto px-6 pt-12 pb-8 md:pt-16 md:pb-10 text-center">
            <p className="text-xs md:text-[13px] font-semibold tracking-[0.22em] uppercase text-[#8C6A24] mb-3.5">
              {t(category.eyebrow, locale)}
            </p>
            <h1 className="font-editorial text-[clamp(2.5rem,5.6vw,4.6rem)] leading-[1.05] text-[#0C141C] text-balance">
              {t(category.headline, locale)}
            </h1>
            <p className="mt-4 max-w-xl mx-auto text-base md:text-[17px] text-[#414B54] leading-relaxed">
              {t(category.description, locale)}
            </p>
          </div>

          <div className="max-w-[1320px] mx-auto px-0 md:px-6 pb-10">
            <div className="md:rounded-[28px] overflow-hidden border border-[#0C141C]/[0.06]">
              <AmbientFilm
                src={category.heroImage}
                alt={t(category.name, locale)}
                tone="light"
                objectPosition={category.heroObjectPosition ?? 'object-center'}
                className="aspect-[16/9] md:aspect-[16/7.2] md:max-h-[54vh]"
                overlayClassName="bg-gradient-to-b from-transparent via-transparent to-[#05090D]/16"
                showControl={false}
              />
            </div>
          </div>
        </section>
      )}

      {/* ACT 2 — Products Showcase OR Prepared Empty State */}
      {products.length > 0 ? (
        <section
          className={`py-20 md:py-28 ${
            isDark
              ? 'bg-[#0C141C] border-t border-white/[0.06]'
              : 'bg-white border-y border-[#0C141C]/[0.07]'
          }`}
        >
          <div className="max-w-[1160px] mx-auto px-6 md:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-14">
              <div>
                <p
                  className={`text-xs font-semibold tracking-[0.2em] uppercase mb-2 ${
                    isDark ? 'text-[#DFBD74]' : 'text-[#8C6A24]'
                  }`}
                >
                  {t(category.name, locale)}
                </p>
                <h2 className="font-editorial text-[clamp(2rem,4vw,3.2rem)] leading-[1.08]">
                  {ui.categoriesUi.featuredInCategory}
                </h2>
              </div>
              <span
                className={`text-sm font-medium tabular-nums ${
                  isDark ? 'text-white/60' : 'text-[#6E767E]'
                }`}
              >
                {products.length === 1
                  ? ui.categoriesUi.itemSingular
                  : `${products.length} ${ui.categoriesUi.itemPlural}`}
              </span>
            </div>

            {/* Editorial full-width flagship showcase panel per product */}
            <div className="space-y-16">
              {products.map((product, idx) => {
                const firstVariant = product.variants[0];
                const canBuy = product.variants.some((v) => v.availability !== 'coming-soon');
                const previewImage = category.secondaryImage ?? firstVariant.image;
                const localCode = `${String(idx + 1).padStart(2, '0')} · ${product.name.en.toUpperCase()}`;

                return (
                  <Reveal
                    key={product.id}
                    className={`rounded-[32px] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch ${
                      isDark
                        ? 'bg-[#141F2B]/70 border border-white/[0.08]'
                        : 'bg-[#FAF9F6] border border-[#0C141C]/[0.07]'
                    }`}
                  >
                    {/* Editorial Visual Side */}
                    <div className="lg:col-span-7 relative min-h-[340px] md:min-h-[460px] overflow-hidden">
                      <button
                        type="button"
                        onClick={() => openProductStory(product)}
                        className="group block w-full h-full text-start focus-visible:outline-offset-[-2px]"
                        aria-label={t(product.name, locale)}
                      >
                        <img
                          src={previewImage}
                          alt={t(product.name, locale)}
                          className="w-full h-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                        />
                      </button>
                    </div>

                    {/* Narrative & Purchase Side */}
                    <div className="lg:col-span-5 p-8 md:p-12 lg:p-14 flex flex-col justify-between gap-8">
                      <div className="space-y-5">
                        <p
                          dir="ltr"
                          className={`text-xs font-semibold tracking-[0.16em] uppercase inline-block ${
                            isDark ? 'text-[#DFBD74]' : 'text-[#8C6A24]'
                          }`}
                        >
                          {localCode}
                        </p>
                        <h3 className="font-editorial text-[clamp(1.85rem,3vw,2.6rem)] leading-[1.1] text-balance">
                          {t(product.name, locale)}
                        </h3>
                        <p
                          className={`text-[15.5px] leading-relaxed text-pretty ${
                            isDark ? 'text-white/75' : 'text-[#565F67]'
                          }`}
                        >
                          {t(product.editorialIntro, locale)}
                        </p>

                        {/* Verified key highlight row (zero pills, clean hairline grid) */}
                        <div
                          className={`pt-6 grid grid-cols-2 gap-x-6 gap-y-5 border-t ${
                            isDark ? 'border-white/[0.08]' : 'border-[#0C141C]/[0.08]'
                          }`}
                        >
                          {product.highlights.slice(0, 4).map((hl) => (
                            <div key={hl.label.en}>
                              <p
                                className={`text-[11.5px] ${
                                  isDark ? 'text-white/55' : 'text-[#6E767E]'
                                }`}
                              >
                                {t(hl.label, locale)}
                              </p>
                              <p className="text-[14.5px] font-semibold mt-0.5 tabular-nums">
                                {t(hl.value, locale)}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div
                        className={`pt-6 border-t space-y-5 ${
                          isDark ? 'border-white/[0.08]' : 'border-[#0C141C]/[0.08]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex items-center gap-2">
                            {product.variants.map((v) => (
                              <span
                                key={v.id}
                                title={t(v.colorName, locale)}
                                className={`w-5 h-5 rounded-full ${
                                  isDark
                                    ? 'ring-1 ring-white/25'
                                    : 'ring-1 ring-[#0C141C]/20'
                                }`}
                                style={{ backgroundColor: v.colorHex }}
                              />
                            ))}
                          </div>
                          <div className="text-end">
                            <span
                              className={`block text-[11px] ${
                                isDark ? 'text-white/55' : 'text-[#6E767E]'
                              }`}
                            >
                              {ui.categoriesUi.startingFrom}
                            </span>
                            <span className="text-xl font-semibold tabular-nums">
                              {formatCurrency(firstVariant.priceEgp, locale)}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            onClick={() => openProductStory(product)}
                            className={`flex-1 h-12 px-6 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                              isDark
                                ? 'bg-[#C89E46] text-[#05090D] hover:bg-[#DFBD74]'
                                : 'bg-[#0C141C] text-white hover:bg-[#1E2B38]'
                            }`}
                          >
                            <span>{ui.categoriesUi.exploreProduct}</span>
                            <Chevron className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                          </button>

                          {canBuy && (
                            <button
                              type="button"
                              onClick={() => navigate({ name: 'buy', slug: product.slug })}
                              className={`h-12 px-6 rounded-full border text-sm font-medium transition-colors whitespace-nowrap ${
                                isDark
                                  ? 'border-white/25 text-white hover:bg-white/10'
                                  : 'border-[#0C141C]/20 text-[#0C141C] hover:border-[#0C141C]'
                              }`}
                            >
                              {ui.actions.buy}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>
      ) : (
        /* Refined Editorial Empty State for Other Accessories — zero invented items! */
        <section className="bg-white border-y border-[#0C141C]/[0.07] py-24 md:py-32">
          <div className="max-w-[780px] mx-auto px-6 text-center">
            <div className="relative w-20 h-20 mx-auto mb-8 flex items-center justify-center">
              <svg
                viewBox="0 0 80 80"
                fill="none"
                aria-hidden="true"
                className="absolute inset-0 w-full h-full"
              >
                <circle cx="40" cy="40" r="38" stroke="rgba(200,158,70,0.35)" strokeWidth="1" />
                <circle cx="40" cy="40" r="28" stroke="rgba(12,20,28,0.1)" strokeWidth="1" />
              </svg>
              <Sparkles className="w-6 h-6 text-[#8C6A24]" strokeWidth={1.5} aria-hidden="true" />
            </div>

            <p className="text-xs font-semibold tracking-[0.22em] uppercase text-[#8C6A24] mb-3">
              {category.emptyState ? t(category.emptyState.kicker, locale) : ui.categoriesUi.inPreparation}
            </p>
            <h2 className="font-editorial text-[clamp(2.1rem,4.4vw,3.4rem)] leading-[1.08] text-[#0C141C] text-balance">
              {category.emptyState
                ? t(category.emptyState.title, locale)
                : ui.categoriesUi.inPreparation}
            </h2>
            {category.emptyState && (
              <>
                <p className="mt-5 text-base md:text-[17px] text-[#565F67] leading-relaxed max-w-xl mx-auto">
                  {t(category.emptyState.body, locale)}
                </p>
                <p className="mt-4 text-sm text-[#6E767E]">{t(category.emptyState.hint, locale)}</p>
              </>
            )}

            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => navigate({ name: 'category', slug: 'watches' })}
                className="h-12 px-7 rounded-full bg-[#0C141C] text-white text-sm font-semibold hover:bg-[#1E2B38] transition-colors"
              >
                {ui.categoriesUi.viewWatches}
              </button>
              <button
                type="button"
                onClick={() => navigate({ name: 'category', slug: 'tasbih-rings' })}
                className="h-12 px-7 rounded-full border border-[#0C141C]/20 text-[#0C141C] text-sm font-medium hover:border-[#0C141C] transition-colors"
              >
                {ui.categoriesUi.viewRings}
              </button>
              <button
                type="button"
                onClick={() => navigate({ name: 'support', section: 'contact' })}
                className="apple-link h-12 px-2 text-sm font-medium text-[#8C6A24]"
              >
                <span>{ui.categoriesUi.contactSupport}</span>
                <Chevron className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ACT 3 — Category Editorial Philosophy Strip */}
      {category.editorialChapter && (
        <section
          className={`py-20 md:py-28 ${
            isDark ? 'bg-[#05090D] text-white' : 'bg-[#FAF9F6] text-[#0C141C]'
          }`}
        >
          <Reveal className="max-w-[780px] mx-auto px-6 text-center space-y-5">
            <Layers
              className={`w-6 h-6 mx-auto ${isDark ? 'text-[#DFBD74]' : 'text-[#8C6A24]'}`}
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <p
              className={`text-xs font-semibold tracking-[0.2em] uppercase ${
                isDark ? 'text-[#DFBD74]' : 'text-[#8C6A24]'
              }`}
            >
              {t(category.editorialChapter.kicker, locale)}
            </p>
            <h2 className="font-editorial text-[clamp(2rem,4vw,3.1rem)] leading-[1.1] text-balance">
              {t(category.editorialChapter.title, locale)}
            </h2>
            <p
              className={`text-base md:text-lg leading-relaxed max-w-2xl mx-auto ${
                isDark ? 'text-white/74' : 'text-[#565F67]'
              }`}
            >
              {t(category.editorialChapter.body, locale)}
            </p>
          </Reveal>
        </section>
      )}

      {/* ACT 4 — Cross-Category Discovery */}
      <section
        className={`py-20 md:py-24 border-t ${
          isDark
            ? 'bg-[#0C141C] border-white/[0.08] text-white'
            : 'bg-[#FAF9F6] border-[#0C141C]/[0.08] text-[#0C141C]'
        }`}
      >
        <div className="max-w-[1160px] mx-auto px-6 md:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <h2 className="font-editorial text-[clamp(1.8rem,3.2vw,2.6rem)]">
              {ui.categoriesUi.otherCategories}
            </h2>
            <button
              type="button"
              onClick={() => navigate({ name: 'shop', category: 'all' })}
              className={`apple-link text-sm font-medium shrink-0 self-start sm:self-auto ${
                isDark ? 'text-[#DFBD74]' : 'text-[#8C6A24]'
              }`}
            >
              <span>{ui.nav.megaViewAll}</span>
              <Chevron className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {otherCategories.map((other) => {
              const otherIsDark = other.tone === 'dark';
              return (
                <button
                  key={other.id}
                  type="button"
                  onClick={() => navigate({ name: 'category', slug: other.slug })}
                  className={`group relative rounded-[24px] overflow-hidden min-h-[260px] text-start flex flex-col justify-end p-8 transition-transform duration-300 hover:-translate-y-0.5 ${
                    otherIsDark ? 'bg-[#05090D] text-white' : 'bg-[#F2EDE3] text-[#0C141C]'
                  }`}
                >
                  <img
                    src={other.heroImage}
                    alt={t(other.name, locale)}
                    loading="lazy"
                    className={`absolute inset-0 w-full h-full object-cover ${
                      other.heroObjectPosition ?? 'object-center'
                    } transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]`}
                  />
                  <div
                    aria-hidden="true"
                    className={`absolute inset-0 ${
                      otherIsDark
                        ? 'bg-gradient-to-t from-[#05090D]/92 via-[#05090D]/42 to-transparent'
                        : 'bg-gradient-to-t from-[#FAF9F6]/94 via-[#FAF9F6]/58 to-transparent'
                    }`}
                  />
                  <div className="relative z-10 flex items-end justify-between gap-4">
                    <div>
                      <p
                        dir="ltr"
                        className={`text-[11px] font-semibold tracking-[0.18em] uppercase mb-1.5 inline-block ${
                          otherIsDark ? 'text-[#DFBD74]' : 'text-[#8C6A24]'
                        }`}
                      >
                        {other.code}
                      </p>
                      <h3 className="font-editorial text-3xl leading-tight">
                        {t(other.name, locale)}
                      </h3>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap shrink-0 ${
                        otherIsDark ? 'text-white' : 'text-[#0C141C]'
                      }`}
                    >
                      <span>{ui.categoriesUi.exploreCategory}</span>
                      <Chevron className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
