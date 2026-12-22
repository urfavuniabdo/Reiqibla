import { useEffect, useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Package, ShieldCheck, Truck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useCms } from '../context/CmsContext';
import { formatCurrency, t } from '../utils/format';
import { SmartImage } from '../components/SmartImage';
import { GroupedSpecsSection } from '../components/GroupedSpecsSection';

interface BuyPageProps {
  slug: string;
}

export function BuyPage({ slug }: BuyPageProps) {
  const { locale, isRtl, ui, navigate, addToCart } = useApp();
  const { getProductById, getProductBySlug } = useCms();
  const product = getProductBySlug(slug);
  const Chevron = isRtl ? ChevronLeft : ChevronRight;

  const isBundle = product?.category === 'bundle';
  const ringProduct = getProductById('zikr-ring-jood-lite');
  const watchProduct = getProductById('qwatch-s6-lite');

  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState<number>(20);
  const [bundleRingVariantId, setBundleRingVariantId] = useState('camel');
  const [bundleWatchVariantId, setBundleWatchVariantId] = useState('obsidian');

  useEffect(() => {
    setSelectedVariantIdx(0);
    setSelectedSize(20);
    setBundleRingVariantId('camel');
    setBundleWatchVariantId('obsidian');
  }, [slug]);

  const activeVariant = useMemo(() => {
    if (!product) return undefined;
    if (isBundle) {
      const targetId =
        bundleRingVariantId === 'obsidian' && bundleWatchVariantId === 'obsidian'
          ? 'obsidian-obsidian'
          : 'camel-obsidian';
      return product.variants.find((v) => v.id === targetId) ?? product.variants[0];
    }
    return product.variants[selectedVariantIdx] ?? product.variants[0];
  }, [product, isBundle, bundleRingVariantId, bundleWatchVariantId, selectedVariantIdx]);

  if (!product || !activeVariant) {
    return (
      <div className="max-w-[760px] mx-auto px-6 pt-36 pb-24 text-center">
        <h1 className="font-editorial text-4xl text-[#0C141C]">{ui.shop.emptyTitle}</h1>
        <button
          type="button"
          onClick={() => navigate({ name: 'shop', category: 'all' })}
          className="mt-8 h-11 px-7 rounded-full bg-[#0C141C] text-white text-sm font-medium"
        >
          {ui.pdp.backToShop}
        </button>
      </div>
    );
  }

  const canPurchase = activeVariant.availability !== 'coming-soon';
  const hasSizes = Boolean(activeVariant.ringSizes && activeVariant.ringSizes.length > 0);
  const ringSizes = activeVariant.ringSizes ?? [18, 20, 22];

  const handleAdd = (openCheckout: boolean) => {
    if (!canPurchase) return;
    addToCart({
      productId: product.id,
      variantId: activeVariant.id,
      ringSize: hasSizes ? selectedSize : undefined,
      bundleConfig: isBundle
        ? { ringVariantId: bundleRingVariantId, watchVariantId: bundleWatchVariantId }
        : undefined,
      openDrawer: !openCheckout,
    });
    if (openCheckout) {
      navigate({ name: 'checkout' });
    }
  };

  return (
    <div className="bg-[#FAF9F6] text-[#0C141C] min-h-screen pt-[52px] animate-page-enter">
      {/* Compact Storefront Sub-Header */}
      <div className="border-b border-[#0C141C]/[0.07] bg-white/75 backdrop-blur-md">
        <div className="max-w-[1160px] mx-auto px-5 md:px-8 h-12 flex items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-semibold text-[#0C141C] truncate">
              {ui.buyPage.titlePrefix} {t(product.name, locale)}
            </span>
          </div>
          {product.storyRoute && (
            <button
              type="button"
              onClick={() => navigate(product.storyRoute!)}
              className="apple-link font-medium text-[#8C6A24] shrink-0 whitespace-nowrap"
            >
              <span>{ui.buyPage.learnMoreLink}</span>
              <Chevron className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Apple Store Sticky-Stage Configurator */}
      <div className="max-w-[1160px] mx-auto px-5 md:px-8 py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Sticky Conceptual Visual Stage */}
        <div className="lg:col-span-7 lg:sticky lg:top-[84px]">
          <div className="aspect-[4/3] w-full rounded-[24px] overflow-hidden border border-[#0C141C]/[0.06] shadow-[0_24px_60px_rgba(12,20,28,0.08)]">
            <SmartImage
              src={activeVariant.image}
              alt={`${t(product.name, locale)} — ${t(activeVariant.colorName, locale)}`}
              tintClass={activeVariant.tintClass}
              tone="dark"
              loading="eager"
              className="w-full h-full"
            />
          </div>
          <p className="mt-3 text-[11.5px] text-[#6E767E] leading-relaxed">
            {ui.buyPage.conceptualNote}
          </p>
        </div>

        {/* Step-by-Step Configuration Column */}
        <div className="lg:col-span-5 space-y-10">
          <div>
            <p dir="ltr" className="text-xs font-medium text-[#8C6A24] mb-2">
              {product.code}
            </p>
            <h1 className="font-editorial text-[clamp(2.2rem,4vw,3.1rem)] leading-[1.08] text-[#0C141C]">
              {ui.buyPage.titlePrefix} {t(product.name, locale)}
            </h1>
            <p className="mt-3 text-sm text-[#565F67] leading-relaxed">
              {t(product.editorialIntro, locale)}
            </p>
            <div className="mt-5 flex items-baseline gap-3">
              <span className="text-2xl font-semibold text-[#0C141C] tabular-nums">
                {formatCurrency(activeVariant.priceEgp, locale)}
              </span>
              {activeVariant.compareAtEgp && (
                <span className="text-sm text-[#6E767E] line-through tabular-nums">
                  {formatCurrency(activeVariant.compareAtEgp, locale)}
                </span>
              )}
            </div>
            {product.isDemoPricing && (
              <p className="mt-2 text-xs text-[#8C6A24]">{ui.pdp.demoPriceNotice}</p>
            )}
          </div>

          {/* Step 1: Finish Selection (Regular Product vs. Duo Bundle) */}
          {!isBundle ? (
            <div className="pt-8 border-t border-[#0C141C]/[0.08]">
              <h2 className="text-sm font-semibold text-[#0C141C] mb-4">{ui.buyPage.stepFinish}</h2>
              <div className="grid grid-cols-2 gap-3">
                {product.variants.map((variant, idx) => {
                  const selected = idx === selectedVariantIdx;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantIdx(idx)}
                      aria-pressed={selected}
                      className={`p-3.5 rounded-xl border text-start flex items-center gap-3 transition-all ${
                        selected
                          ? 'bg-white border-[#C89E46] shadow-[0_6px_18px_rgba(200,158,70,0.12)]'
                          : 'bg-white/60 border-[#0C141C]/[0.1] hover:border-[#0C141C]/30'
                      }`}
                    >
                      <span
                        className="w-6 h-6 rounded-full shrink-0 ring-1 ring-[#0C141C]/15"
                        style={{ backgroundColor: variant.colorHex }}
                      />
                      <span className="text-sm font-medium text-[#0C141C] truncate">
                        {t(variant.colorName, locale)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-8 pt-8 border-t border-[#0C141C]/[0.08]">
              {ringProduct && (
                <div>
                  <h2 className="text-sm font-semibold text-[#0C141C] mb-4">
                    {ui.buyPage.stepBundleRing}
                  </h2>
                  <div className="grid grid-cols-2 gap-3">
                    {ringProduct.variants.map((v) => {
                      const selected = bundleRingVariantId === v.id;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => setBundleRingVariantId(v.id)}
                          aria-pressed={selected}
                          className={`p-3.5 rounded-xl border text-start flex items-center gap-3 transition-all ${
                            selected
                              ? 'bg-white border-[#C89E46] shadow-[0_6px_18px_rgba(200,158,70,0.12)]'
                              : 'bg-white/60 border-[#0C141C]/[0.1] hover:border-[#0C141C]/30'
                          }`}
                        >
                          <span
                            className="w-6 h-6 rounded-full shrink-0 ring-1 ring-[#0C141C]/15"
                            style={{ backgroundColor: v.colorHex }}
                          />
                          <span className="text-sm font-medium text-[#0C141C] truncate">
                            {t(v.colorName, locale)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {watchProduct && (
                <div>
                  <h2 className="text-sm font-semibold text-[#0C141C] mb-4">
                    {ui.buyPage.stepBundleWatch}
                  </h2>
                  <div className="grid grid-cols-3 gap-2.5">
                    {watchProduct.variants.map((v) => {
                      const selected = bundleWatchVariantId === v.id;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => setBundleWatchVariantId(v.id)}
                          aria-pressed={selected}
                          className={`p-3 rounded-xl border text-center flex flex-col items-center gap-2 transition-all ${
                            selected
                              ? 'bg-white border-[#C89E46] shadow-[0_6px_18px_rgba(200,158,70,0.12)]'
                              : 'bg-white/60 border-[#0C141C]/[0.1] hover:border-[#0C141C]/30'
                          }`}
                        >
                          <span
                            className="w-5 h-5 rounded-full ring-1 ring-[#0C141C]/15"
                            style={{ backgroundColor: v.colorHex }}
                          />
                          <span className="text-xs font-medium text-[#0C141C]">
                            {t(v.colorName, locale)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 2 / 3: Ring Size Selection */}
          {hasSizes && (
            <div className="pt-8 border-t border-[#0C141C]/[0.08]">
              <h2 className="text-sm font-semibold text-[#0C141C] mb-4">
                {isBundle ? ui.buyPage.stepBundleSize : ui.buyPage.stepSize}
              </h2>
              <div className="grid grid-cols-3 gap-3">
                {ringSizes.map((size) => {
                  const selected = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      aria-pressed={selected}
                      className={`h-12 rounded-xl border text-sm font-semibold tabular-nums transition-all ${
                        selected
                          ? 'bg-[#0C141C] text-white border-[#0C141C]'
                          : 'bg-white text-[#0C141C] border-[#0C141C]/[0.12] hover:border-[#0C141C]/35'
                      }`}
                    >
                      <span dir="ltr">{size} mm</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Summary & Checkout Actions */}
          <div className="pt-8 border-t border-[#0C141C]/[0.08] space-y-5">
            <div>
              <h2 className="text-sm font-semibold text-[#0C141C] mb-2">{ui.buyPage.stepSummary}</h2>
              <p className="text-sm text-[#565F67]">
                {t(product.name, locale)} — {t(activeVariant.colorName, locale)}
                {hasSizes ? ` · ${ui.cart.size} ${selectedSize}` : ''}
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <button
                type="button"
                disabled={!canPurchase}
                onClick={() => handleAdd(false)}
                className={`w-full h-12 rounded-full text-sm font-semibold transition-colors ${
                  canPurchase
                    ? 'bg-[#0C141C] text-white hover:bg-[#1E2B38]'
                    : 'bg-[#E6DFD0] text-[#6E767E] cursor-not-allowed'
                }`}
              >
                {canPurchase ? ui.pdp.addToBag : ui.pdp.notifyUnavailable}
              </button>

              {canPurchase && (
                <button
                  type="button"
                  onClick={() => handleAdd(true)}
                  className="w-full h-12 rounded-full border border-[#0C141C]/20 text-[#0C141C] text-sm font-semibold hover:border-[#0C141C] transition-colors"
                >
                  {ui.pdp.buyNowCod}
                </button>
              )}
            </div>

            <div className="pt-2 space-y-2.5 text-xs text-[#565F67]">
              <div className="flex items-center gap-2.5">
                <Truck className="w-4 h-4 text-[#8C6A24] shrink-0" strokeWidth={1.5} />
                <span>{ui.pdp.codNote}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#8C6A24] shrink-0" strokeWidth={1.5} />
                <span>{ui.pdp.warrantyNote}</span>
              </div>
            </div>
          </div>

          {/* What's in the box */}
          {product.inTheBox.length > 0 && (
            <div className="pt-8 border-t border-[#0C141C]/[0.08]">
              <h2 className="text-sm font-semibold text-[#0C141C] mb-4 flex items-center gap-2">
                <Package className="w-4 h-4 text-[#8C6A24]" strokeWidth={1.5} />
                <span>{ui.pdp.boxTitle}</span>
              </h2>
              <ul className="space-y-2 text-sm text-[#565F67]">
                {product.inTheBox.map((item) => (
                  <li key={item.en} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#8C6A24] shrink-0 mt-0.5" strokeWidth={1.5} />
                    <span>{t(item, locale)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Unified Apple-Style Grouped Technical Specifications below configurator */}
      {product.specs.length > 0 && (
        <GroupedSpecsSection
          id="specs"
          eyebrow={ui.productExp.specsEyebrow}
          title={ui.productExp.specsTitle}
          groups={
            product.specGroups && product.specGroups.length > 0
              ? product.specGroups
              : [
                  {
                    id: 'general',
                    icon: 'layers',
                    title: { ar: 'المواصفات', en: 'Specifications' },
                    items: product.specs,
                  },
                ]
          }
          note={ui.productExp.specsDisclaimer}
        />
      )}
    </div>
  );
}
