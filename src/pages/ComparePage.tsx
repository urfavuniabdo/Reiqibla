import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useCms } from '../context/CmsContext';
import { formatCurrency, t } from '../utils/format';
import { SmartImage } from '../components/SmartImage';
import { openPurchase } from '../config/purchase';

export function ComparePage() {
  const { locale, isRtl, ui, navigate } = useApp();
  const { visibleProducts } = useCms();
  const DirArrow = isRtl ? ArrowLeft : ArrowRight;

  const comparable = visibleProducts.filter((p) => Boolean(p.comparisonData));

  const rows: Array<{
    key: string;
    label: string;
    render: (p: (typeof comparable)[number]) => string;
  }> = [
    { key: 'display', label: ui.compare.display, render: (p) => t(p.comparisonData!.display, locale) },
    { key: 'battery', label: ui.compare.battery, render: (p) => t(p.comparisonData!.battery, locale) },
    {
      key: 'prayer',
      label: ui.compare.prayerReminders,
      render: (p) => t(p.comparisonData!.prayerReminders, locale),
    },
    {
      key: 'qibla',
      label: ui.compare.qiblaCompass,
      render: (p) => t(p.comparisonData!.qiblaCompass, locale),
    },
    {
      key: 'tasbih',
      label: ui.compare.tasbihCounter,
      render: (p) => t(p.comparisonData!.tasbihCounter, locale),
    },
    {
      key: 'health',
      label: ui.compare.healthTracking,
      render: (p) => t(p.comparisonData!.healthTracking, locale),
    },
    {
      key: 'water',
      label: ui.compare.waterResistance,
      render: (p) => t(p.comparisonData!.waterResistance, locale),
    },
    {
      key: 'app',
      label: ui.compare.companionApp,
      render: (p) => t(p.comparisonData!.companionApp, locale),
    },
    { key: 'ideal', label: ui.compare.idealFor, render: (p) => t(p.comparisonData!.idealFor, locale) },
  ];

  return (
    <div className="max-w-[1100px] mx-auto px-5 md:px-8 pt-24 pb-20 md:pt-28 animate-page-enter">
      <div className="text-center max-w-2xl mx-auto mb-14">
        <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#A9761C] mb-2">
          {ui.compare.kicker}
        </p>
        <h1 className="font-editorial text-[clamp(2.2rem,4vw,3.4rem)] text-[#0C141C] leading-tight text-balance">
          {ui.compare.title}
        </h1>
        <p className="mt-3 text-[15px] text-[#6E6A66]">{ui.compare.subtitle}</p>
      </div>

      {/* Scroll-safe comparison surface */}
      <div className="bg-white rounded-[24px] border border-[#0C141C]/[0.07] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse">
            <thead>
              <tr className="border-b border-[#0C141C]/[0.08]">
                <th className="w-[28%] p-6 text-start align-bottom text-xs font-medium text-[#6E6A66]">
                  {ui.compare.feature}
                </th>
                {comparable.map((product) => (
                  <th key={product.id} className="w-[36%] p-6 text-start align-top">
                    <div className="aspect-[16/10] rounded-xl overflow-hidden mb-4">
                      <SmartImage
                        src={product.variants[0].image}
                        alt={t(product.name, locale)}
                        tintClass={product.variants[0].tintClass}
                        tone="dark"
                        className="w-full h-full"
                      />
                    </div>
                    <p dir="ltr" className="text-xs text-[#A9761C] font-medium inline-block">{product.code}</p>
                    <h2 className="text-xl font-semibold text-[#0C141C] mt-1">
                      {t(product.name, locale)}
                    </h2>
                    <p className="text-base font-semibold text-[#0C141C] mt-2 tabular-nums">
                      {formatCurrency(product.variants[0].priceEgp, locale)}
                    </p>
                    <div className="mt-3 flex items-center gap-2">
                      {product.variants.map((v) => (
                        <span
                          key={v.id}
                          title={t(v.colorName, locale)}
                          className="w-4 h-4 rounded-full ring-1 ring-[#0C141C]/20"
                          style={{ backgroundColor: v.colorHex }}
                        />
                      ))}
                    </div>
                    <div className="mt-5 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => openPurchase(product)}
                        className="h-9 px-5 rounded-full bg-[#0C141C] text-white text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#1E2B38] transition-colors whitespace-nowrap"
                      >
                        <span>{ui.actions.buy}</span>
                        <DirArrow className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      {product.storyRoute && (
                        <button
                          type="button"
                          onClick={() => navigate(product.storyRoute!)}
                          className="apple-link text-xs font-medium text-[#0C141C]"
                        >
                          {ui.actions.learnMore}
                        </button>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0C141C]/[0.06] text-sm">
              {rows.map((row) => (
                <tr key={row.key} className="hover:bg-[#FFFFFF]/60 transition-colors">
                  <td className="p-5 md:px-6 text-[#6E6A66] font-medium">{row.label}</td>
                  {comparable.map((product) => (
                    <td key={product.id} className="p-5 md:px-6 text-[#0C141C] tabular-nums">
                      {row.render(product)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
