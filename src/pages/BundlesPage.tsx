import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useCms } from '../context/CmsContext';
import { CONCEPT_MEDIA } from '../data/products';
import { calculateBundleSavings } from '../utils/commerce';
import { formatCurrency, t } from '../utils/format';
import { ProductCard } from '../components/ProductCard';
import { SmartImage } from '../components/SmartImage';

export function BundlesPage() {
  const { locale, ui, addToCart, navigate } = useApp();
  const { getProductById, visibleProducts } = useCms();

  const bundleProduct = getProductById('complete-faith-duo')!;
  const ringProduct = getProductById('zikr-ring-jood-lite')!;
  const watchProduct = getProductById('qwatch-s6-lite')!;
  const accessories = visibleProducts.filter((p) => p.category === 'accessory');

  const [ringVarId, setRingVarId] = useState(ringProduct.variants[0].id);
  const [watchVarId, setWatchVarId] = useState(watchProduct.variants[0].id);
  const [ringSize, setRingSize] = useState(20);

  const selectedRing = ringProduct.variants.find((v) => v.id === ringVarId) ?? ringProduct.variants[0];
  const selectedWatch = watchProduct.variants.find((v) => v.id === watchVarId) ?? watchProduct.variants[0];

  const bundleVariant = bundleProduct.variants[0];
  const { combinedStandalone, savingsEgp } = calculateBundleSavings(
    [selectedRing.priceEgp, selectedWatch.priceEgp],
    bundleVariant.priceEgp
  );

  const handleAddBundle = () => {
    addToCart({
      productId: bundleProduct.id,
      variantId: bundleVariant.id,
      ringSize,
      bundleConfig: { ringVariantId: selectedRing.id, watchVariantId: selectedWatch.id },
    });
  };

  return (
    <div className="max-w-[1160px] mx-auto px-5 md:px-8 pt-24 pb-20 md:pt-28 animate-page-enter">
      <div className="max-w-2xl mb-12">
        <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#A9761C] mb-2">
          {ui.bundles.kicker}
        </p>
        <h1 className="font-editorial text-[clamp(2.2rem,4vw,3.4rem)] text-[#0C141C] leading-tight text-balance">
          {ui.bundles.title}
        </h1>
        <p className="mt-3 text-[15px] text-[#6E6A66] leading-relaxed">{ui.bundles.subtitle}</p>
      </div>

      {/* Honest placeholder transparency note */}
      <div className="mb-10 rounded-2xl bg-[#F2F2F2] px-5 py-3.5 text-xs text-[#805B14]">
        {ui.bundles.placeholderNote}
      </div>

      {/* Interactive Duo Bundle Configurator */}
      <section className="rounded-[24px] bg-white border border-[#0C141C]/[0.07] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch mb-20">
        <div className="lg:col-span-6 relative flex flex-col">
          <div className="aspect-[16/10] w-full">
            <SmartImage
              src={CONCEPT_MEDIA.duoSculpture}
              alt={t(bundleProduct.name, locale)}
              tone="dark"
              className="w-full h-full"
            />
          </div>
          {/* Live tinted paired conceptual previews */}
          <div className="grid grid-cols-2 gap-4 p-5 bg-[#FFFFFF] border-t border-[#0C141C]/[0.06] flex-1">
            <div className="flex flex-col items-center text-center">
              <div className="w-full aspect-[4/3] rounded-xl overflow-hidden mb-2">
                <SmartImage
                  src={selectedRing.image}
                  alt={t(selectedRing.colorName, locale)}
                  tintClass={selectedRing.tintClass}
                  tone="dark"
                  className="w-full h-full"
                />
              </div>
              <span className="text-xs font-medium text-[#0C141C]">
                {t(ringProduct.name, locale)} · {t(selectedRing.colorName, locale)}
              </span>
            </div>
            <div className="flex flex-col items-center text-center">
              <div className="w-full aspect-[4/3] rounded-xl overflow-hidden mb-2">
                <SmartImage
                  src={selectedWatch.image}
                  alt={t(selectedWatch.colorName, locale)}
                  tintClass={selectedWatch.tintClass}
                  tone="light"
                  className="w-full h-full"
                />
              </div>
              <span className="text-xs font-medium text-[#0C141C]">
                {t(watchProduct.name, locale)} · {t(selectedWatch.colorName, locale)}
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 p-7 md:p-10 lg:p-12 flex flex-col justify-center">
          <p className="text-xs font-medium text-[#A9761C] mb-2">{ui.bundles.bundlesSection}</p>
          <h2 className="font-editorial text-3xl text-[#0C141C]">
            {t(bundleProduct.name, locale)}
          </h2>
          <p className="mt-2.5 text-sm text-[#6E6A66] leading-relaxed">
            {t(bundleProduct.editorialIntro, locale)}
          </p>

          <div className="mt-6 space-y-5 pt-6 border-t border-[#0C141C]/[0.08]">
            <div>
              <p className="text-xs text-[#6E6A66] mb-2.5">
                {ui.pdp.bundleRingColor}:{' '}
                <span className="font-semibold text-[#0C141C]">{t(selectedRing.colorName, locale)}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {ringProduct.variants.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setRingVarId(v.id)}
                    className={`h-9 px-3 rounded-full border inline-flex items-center gap-2 text-xs font-medium transition-colors ${
                      ringVarId === v.id
                        ? 'border-[#E0AC3E] bg-[#F2F2F2] text-[#0C141C]'
                        : 'border-[#0C141C]/12 bg-white text-[#6E6A66]'
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-full ring-1 ring-[#0C141C]/15"
                      style={{ backgroundColor: v.colorHex }}
                    />
                    <span>{t(v.colorName, locale)}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs text-[#6E6A66] mb-2">{ui.pdp.sizeLabel}</p>
              <div className="flex items-center gap-2">
                {[18, 20, 22].map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setRingSize(sz)}
                    className={`min-w-[46px] h-9 rounded-full text-xs font-medium tabular-nums transition-colors ${
                      ringSize === sz ? 'bg-[#0C141C] text-white' : 'bg-[#F2F2F2] text-[#0C141C]'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs text-[#6E6A66] mb-2.5">
                {ui.pdp.bundleWatchColor}:{' '}
                <span className="font-semibold text-[#0C141C]">{t(selectedWatch.colorName, locale)}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {watchProduct.variants.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setWatchVarId(v.id)}
                    className={`h-9 px-3 rounded-full border inline-flex items-center gap-2 text-xs font-medium transition-colors ${
                      watchVarId === v.id
                        ? 'border-[#E0AC3E] bg-[#F2F2F2] text-[#0C141C]'
                        : 'border-[#0C141C]/12 bg-white text-[#6E6A66]'
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-full ring-1 ring-[#0C141C]/15"
                      style={{ backgroundColor: v.colorHex }}
                    />
                    <span>{t(v.colorName, locale)}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-7 pt-6 border-t border-[#0C141C]/[0.08] space-y-2 text-sm">
            <div className="flex items-center justify-between text-[#6E6A66]">
              <span>{ui.bundles.individual}</span>
              <span className="line-through tabular-nums">
                {formatCurrency(combinedStandalone, locale)}
              </span>
            </div>
            <div className="flex items-center justify-between text-[#A9761C] font-medium">
              <span>{ui.bundles.youSave}</span>
              <span className="tabular-nums">{formatCurrency(savingsEgp, locale)}</span>
            </div>
            <div className="flex items-center justify-between text-lg font-semibold text-[#0C141C] pt-1">
              <span>{ui.bundles.bundlePrice}</span>
              <span className="tabular-nums">{formatCurrency(bundleVariant.priceEgp, locale)}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAddBundle}
            className="mt-6 w-full h-12 rounded-full bg-[#0C141C] text-white text-sm font-medium hover:bg-[#1E2B38] transition-colors"
          >
            {ui.bundles.configureBundle}
          </button>
          <button
            type="button"
            onClick={() => navigate({ name: 'product', slug: bundleProduct.slug })}
            className="mt-3 w-full h-10 rounded-full text-sm font-medium text-[#A9761C] hover:underline"
          >
            {ui.buyPage.learnMoreLink}
          </button>
        </div>
      </section>

      {/* Accessories Grid */}
      <section>
        <h2 className="font-editorial text-3xl text-[#0C141C] mb-8">
          {ui.bundles.accessoriesSection}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {accessories.map((acc) => (
            <ProductCard key={acc.id} product={acc} />
          ))}
        </div>
      </section>
    </div>
  );
}
