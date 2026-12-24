import { useState } from 'react';
import { Eye } from 'lucide-react';
import type { Product } from '../types/store';
import { useApp } from '../context/AppContext';
import { formatCurrency, t } from '../utils/format';
import { SmartImage } from './SmartImage';
import { openPurchase } from '../config/purchase';

interface ProductCardProps {
  product: Product;
  onOpen?: () => void;
}

export function ProductCard({ product, onOpen }: ProductCardProps) {
  const { locale, ui, navigate, setQuickViewProductId } = useApp();
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const activeVariant = product.variants[selectedVariantIdx] ?? product.variants[0];

  const handleLearnMore = () => {
    if (onOpen) {
      onOpen();
      return;
    }
    navigate(product.storyRoute ?? { name: 'product', slug: product.slug });
  };

  const handleBuy = () => {
    openPurchase(product);
  };

  const availabilityText =
    activeVariant.availability === 'coming-soon'
      ? ui.shop.comingSoon
      : activeVariant.availability === 'low-stock'
        ? ui.shop.lowStock
        : ui.shop.inStock;

  return (
    <article className="group flex flex-col bg-white rounded-2xl overflow-hidden border border-[#0C141C]/[0.06] transition-[transform,box-shadow] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:shadow-[0_18px_40px_rgba(12,20,28,0.08)]">
      {/* Full-bleed conceptual studio artwork */}
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        <button
          type="button"
          onClick={handleLearnMore}
          className="block w-full h-full text-start focus-visible:outline-offset-[-2px]"
          aria-label={t(product.name, locale)}
        >
          <SmartImage
            src={activeVariant.image}
            alt={`${t(product.name, locale)} — ${t(activeVariant.colorName, locale)}`}
            tintClass={activeVariant.tintClass}
            tone="dark"
            className="w-full h-full"
            imgClassName="group-hover:scale-[1.04]"
          />
        </button>

        {/* Subtle quick view affordance */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setQuickViewProductId(product.id);
          }}
          aria-label={`${ui.home.quickView}: ${t(product.name, locale)}`}
          className="absolute bottom-3 end-3 inline-flex items-center gap-1.5 rounded-full bg-[#FFFFFF]/92 backdrop-blur-sm text-[#0C141C] px-3.5 py-2 text-xs font-medium shadow-[0_6px_20px_rgba(5,9,13,0.18)] opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 focus-visible:opacity-100 transition-all duration-200 hover:bg-[#0C141C] hover:text-white whitespace-nowrap"
        >
          <Eye className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
          <span>{ui.home.quickView}</span>
        </button>
      </div>

      {/* Editorial metadata & dual actions */}
      <div className="flex flex-col flex-1 p-6">
        <div className="flex items-center gap-2 text-xs text-[#6E6A66] mb-2">
          <span dir="ltr">{product.code}</span>
          <span aria-hidden="true">·</span>
          <span className={activeVariant.availability === 'coming-soon' ? 'text-[#A9761C]' : ''}>
            {availabilityText}
          </span>
        </div>

        <button
          type="button"
          onClick={handleLearnMore}
          className="text-start focus-visible:outline-none"
        >
          <h3 className="text-[19px] font-semibold text-[#0C141C] leading-snug group-hover:text-[#A9761C] transition-colors">
            {t(product.name, locale)}
          </h3>
        </button>

        <p className="text-sm text-[#6E6A66] mt-1.5 line-clamp-2 leading-relaxed">
          {t(product.shortDescription, locale)}
        </p>

        {/* Finish swatches + baseline-aligned price */}
        <div className="mt-auto pt-5 flex items-center justify-between gap-4 border-t border-[#0C141C]/[0.06]">
          <div className="flex items-center gap-2">
            {product.variants.map((variant, idx) => {
              const selected = idx === selectedVariantIdx;
              return (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => setSelectedVariantIdx(idx)}
                  aria-label={`${t(product.name, locale)} — ${t(variant.colorName, locale)}`}
                  aria-pressed={selected}
                  title={t(variant.colorName, locale)}
                  className={`w-4 h-4 rounded-full transition-all duration-150 ${
                    selected
                      ? 'ring-2 ring-[#E0AC3E] ring-offset-2 ring-offset-white'
                      : 'ring-1 ring-[#0C141C]/20 hover:ring-[#0C141C]/45'
                  }`}
                  style={{ backgroundColor: variant.colorHex }}
                />
              );
            })}
          </div>

          <div className="text-end shrink-0">
            {activeVariant.compareAtEgp && (
              <span className="text-xs text-[#6E6A66] line-through me-2 tabular-nums">
                {formatCurrency(activeVariant.compareAtEgp, locale)}
              </span>
            )}
            <span className="text-[15px] font-semibold text-[#0C141C] tabular-nums whitespace-nowrap">
              {formatCurrency(activeVariant.priceEgp, locale)}
            </span>
          </div>
        </div>

        {/* Clean Apple-style dual CTA row */}
        <div className="mt-4 flex items-center gap-3">
          <button
            type="button"
            onClick={handleBuy}
            className="flex-1 h-10 rounded-full bg-[#0C141C] text-white text-xs font-medium hover:bg-[#1E2B38] transition-colors"
          >
            {activeVariant.availability === 'coming-soon' ? ui.pdp.viewDetails : ui.actions.buy}
          </button>
          <button
            type="button"
            onClick={handleLearnMore}
            className="h-10 px-4 rounded-full border border-[#0C141C]/15 text-[#0C141C] text-xs font-medium hover:border-[#0C141C]/40 transition-colors whitespace-nowrap"
          >
            {ui.actions.learnMore}
          </button>
        </div>
      </div>
    </article>
  );
}
