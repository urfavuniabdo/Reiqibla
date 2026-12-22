import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useCms } from '../context/CmsContext';
import { formatCurrency, t } from '../utils/format';
import { SmartImage } from './SmartImage';

export function QuickViewModal() {
  const { locale, isRtl, ui, quickViewProductId, setQuickViewProductId, addToCart, navigate } =
    useApp();
  const { getProductById } = useCms();
  const product = quickViewProductId ? getProductById(quickViewProductId) : undefined;
  const [variantIdx, setVariantIdx] = useState(0);
  const [ringSize, setRingSize] = useState<number>(20);

  useEffect(() => {
    setVariantIdx(0);
    setRingSize(20);
  }, [quickViewProductId]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setQuickViewProductId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, setQuickViewProductId]);

  if (!product) return null;

  const variant = product.variants[variantIdx] ?? product.variants[0];
  const canAdd = variant.availability !== 'coming-soon';
  const DirArrow = isRtl ? ArrowLeft : ArrowRight;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0C141C]/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={t(product.name, locale)}
      onClick={() => setQuickViewProductId(null)}
    >
      <div
        className="relative w-full max-w-3xl bg-white rounded-[24px] overflow-hidden shadow-[0_28px_80px_rgba(12,20,28,0.22)] grid grid-cols-1 md:grid-cols-2 animate-page-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setQuickViewProductId(null)}
          aria-label={ui.nav.close}
          className="absolute top-4 end-4 z-10 w-9 h-9 rounded-full bg-white/90 text-[#0C141C] flex items-center justify-center hover:bg-[#0C141C] hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="aspect-[4/3] md:aspect-auto md:min-h-[380px]">
          <SmartImage
            src={variant.image}
            alt={`${t(product.name, locale)} — ${t(variant.colorName, locale)}`}
            tintClass={variant.tintClass}
            tone="dark"
            className="w-full h-full"
          />
        </div>

        <div className="p-6 md:p-8 flex flex-col">
          <p className="text-xs text-[#8C6A24] font-medium mb-2">{product.code}</p>
          <h2 className="text-2xl font-semibold text-[#0C141C] leading-tight">
            {t(product.name, locale)}
          </h2>
          <p className="text-sm text-[#565F67] mt-2 leading-relaxed">
            {t(product.shortDescription, locale)}
          </p>

          <div className="mt-5 flex items-baseline gap-2.5">
            <span className="text-2xl font-semibold text-[#0C141C] tabular-nums">
              {formatCurrency(variant.priceEgp, locale)}
            </span>
            {variant.compareAtEgp && (
              <span className="text-sm text-[#6E767E] line-through tabular-nums">
                {formatCurrency(variant.compareAtEgp, locale)}
              </span>
            )}
          </div>

          <div className="mt-5 pt-5 border-t border-[#0C141C]/[0.08]">
            <p className="text-xs text-[#565F67] mb-2.5">
              {ui.pdp.colorLabel}:{' '}
              <span className="font-semibold text-[#0C141C]">{t(variant.colorName, locale)}</span>
            </p>
            <div className="flex items-center gap-2.5">
              {product.variants.map((v, idx) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVariantIdx(idx)}
                  aria-label={t(v.colorName, locale)}
                  aria-pressed={idx === variantIdx}
                  className={`w-7 h-7 rounded-full transition-all ${
                    idx === variantIdx
                      ? 'ring-2 ring-[#C89E46] ring-offset-2'
                      : 'ring-1 ring-[#0C141C]/20'
                  }`}
                  style={{ backgroundColor: v.colorHex }}
                />
              ))}
            </div>
          </div>

          {variant.ringSizes && variant.ringSizes.length > 0 && (
            <div className="mt-5">
              <p className="text-xs text-[#565F67] mb-2">{ui.pdp.sizeLabel}</p>
              <div className="flex items-center gap-2">
                {variant.ringSizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setRingSize(size)}
                    className={`min-w-[44px] h-9 rounded-full text-xs font-medium tabular-nums transition-colors ${
                      ringSize === size
                        ? 'bg-[#0C141C] text-white'
                        : 'bg-[#F3EFE6] text-[#0C141C] hover:bg-[#E8E1D3]'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-auto pt-6 flex flex-col gap-2.5">
            <button
              type="button"
              disabled={!canAdd}
              onClick={() => {
                setQuickViewProductId(null);
                addToCart({
                  productId: product.id,
                  variantId: variant.id,
                  ringSize: variant.ringSizes ? ringSize : undefined,
                  bundleConfig:
                    product.category === 'bundle'
                      ? { ringVariantId: 'camel', watchVariantId: 'obsidian' }
                      : undefined,
                });
              }}
              className={`w-full h-11 rounded-full text-sm font-medium transition-colors ${
                canAdd
                  ? 'bg-[#0C141C] text-white hover:bg-[#16222E]'
                  : 'bg-[#F3EFE6] text-[#6E767E] cursor-not-allowed'
              }`}
            >
              {canAdd ? ui.pdp.addToBag : ui.pdp.notifyUnavailable}
            </button>

            <button
              type="button"
              onClick={() => navigate(product.storyRoute ?? { name: 'product', slug: product.slug })}
              className="w-full h-10 rounded-full text-sm font-medium text-[#0C141C] hover:text-[#8C6A24] inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>{ui.pdp.viewDetails}</span>
              <DirArrow className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
