import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useCms } from '../context/CmsContext';
import { t } from '../utils/format';
import { MediaThumb } from './MediaThumb';
import { firstImageUrl, mediaListFrom } from '../utils/media';
import { categoryFrame, frameStyle } from '../utils/imageFrame';

interface MegaMenuProps {
  onClose: () => void;
}

/**
 * Apple-style Mega Menu presenting the three exact iQibla categories:
 * Watches, Tasbih Rings, and Other Accessories (in preparation).
 */
export function MegaMenu({ onClose }: MegaMenuProps) {
  const { locale, isRtl, ui, navigate } = useApp();
  const { visibleCategories, getProductsForCategory } = useCms();
  const Chevron = isRtl ? ChevronLeft : ChevronRight;

  const go = (route: Parameters<typeof navigate>[0]) => {
    onClose();
    navigate(route);
  };

  return (
    <div
      className="hidden lg:block fixed inset-x-0 top-[52px] z-40 bg-[#FFFFFF]/97 backdrop-blur-xl border-b border-[#0C141C]/[0.08] shadow-[0_24px_60px_rgba(5,9,13,0.16)] animate-menu-drop"
      onMouseLeave={onClose}
    >
      <div className="max-w-[1160px] mx-auto px-8 py-10">
        <div className="flex items-center justify-between mb-6">
          <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#A9761C]">
            {ui.nav.megaDevices}
          </p>
          <button
            type="button"
            onClick={() => go({ name: 'shop', category: 'all' })}
            className="apple-link text-xs font-semibold text-[#0C141C]"
          >
            <span>{ui.nav.megaViewAll}</span>
            <Chevron className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        {/* Exact 3 Main Category Columns */}
        <div className="grid grid-cols-3 gap-6">
          {visibleCategories.map((category) => {
            const catProducts = getProductsForCategory(category);
            const isEmpty = catProducts.length === 0;

            return (
              <div key={category.id} className="group flex flex-col">
                <button
                  type="button"
                  onClick={() => go({ name: 'category', slug: category.slug })}
                  className="aspect-[4/3] w-full rounded-xl overflow-hidden mb-3.5 text-start border border-[#0C141C]/[0.06] bg-[#FFFFFF]"
                >
                  <MediaThumb
                    src={firstImageUrl(mediaListFrom(category.heroImage, category.heroMedia), category.heroImage)}
                    alt={t(category.name, locale)}
                    style={frameStyle(categoryFrame(category))}
                    className="w-full h-full object-contain transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                  />
                </button>

                <div className="flex items-baseline justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => go({ name: 'category', slug: category.slug })}
                    className="text-[15px] font-semibold text-[#0C141C] hover:text-[#A9761C] transition-colors text-start"
                  >
                    {t(category.name, locale)}
                  </button>
                  <span className="text-[11px] text-[#6E6A66] shrink-0">
                    {isEmpty
                      ? ui.categoriesUi.inPreparation
                      : catProducts.length === 1
                        ? ui.categoriesUi.itemSingular
                        : `${catProducts.length} ${ui.categoriesUi.itemPlural}`}
                  </span>
                </div>

                {/* Direct product links under non-empty categories */}
                <div className="mt-2.5 flex flex-col items-start gap-1.5 text-xs">
                  {!isEmpty ? (
                    catProducts.map((product) => (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() =>
                          go(product.storyRoute ?? { name: 'product', slug: product.slug })
                        }
                        className="text-[#6E6A66] hover:text-[#0C141C] transition-colors"
                      >
                        {t(product.name, locale)}
                      </button>
                    ))
                  ) : (
                    <button
                      type="button"
                      onClick={() => go({ name: 'category', slug: category.slug })}
                      className="text-[#6E6A66] hover:text-[#0C141C] transition-colors"
                    >
                      {ui.categoriesUi.exploreCategory}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Clean Secondary Navigation Strip */}
        <div className="mt-8 pt-6 border-t border-[#0C141C]/[0.07] flex items-center justify-between gap-6 text-xs">
          <div className="flex items-center gap-6 text-[#6E6A66]">
            <button
              type="button"
              onClick={() => go({ name: 'ecosystem' })}
              className="hover:text-[#0C141C] transition-colors"
            >
              {ui.nav.ecosystem}
            </button>
            <button
              type="button"
              onClick={() => go({ name: 'about' })}
              className="hover:text-[#0C141C] transition-colors"
            >
              {ui.nav.about}
            </button>
          </div>

          <button
            type="button"
            onClick={() => go({ name: 'tracking' })}
            className="font-medium text-[#0C141C] hover:text-[#A9761C] transition-colors"
          >
            {ui.nav.track}
          </button>
        </div>
      </div>
    </div>
  );
}
