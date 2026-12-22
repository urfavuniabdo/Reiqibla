import { useEffect, useState } from 'react';
import { Check, Search } from 'lucide-react';
import type { OrderRecord } from '../types/store';
import { useApp } from '../context/AppContext';
import { SAMPLE_TRACKING_ORDER } from '../config/integration';
import { findOrderByNumber } from '../utils/commerce';
import { formatCurrency, formatDate, t } from '../utils/format';

interface TrackingPageProps {
  initialOrderNumber?: string;
}

export function TrackingPage({ initialOrderNumber }: TrackingPageProps) {
  const { locale, ui, orders } = useApp();
  const [input, setInput] = useState(initialOrderNumber ?? '');
  const [searchedQuery, setSearchedQuery] = useState(initialOrderNumber ?? '');
  const [result, setResult] = useState<OrderRecord | null>(() =>
    initialOrderNumber ? findOrderByNumber(orders, SAMPLE_TRACKING_ORDER, initialOrderNumber) : null
  );

  useEffect(() => {
    if (initialOrderNumber) {
      setInput(initialOrderNumber);
      setSearchedQuery(initialOrderNumber);
      setResult(findOrderByNumber(orders, SAMPLE_TRACKING_ORDER, initialOrderNumber));
    }
  }, [initialOrderNumber, orders]);

  const performLookup = (query: string) => {
    setInput(query);
    setSearchedQuery(query);
    setResult(findOrderByNumber(orders, SAMPLE_TRACKING_ORDER, query));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performLookup(input);
  };

  return (
    <div className="max-w-[860px] mx-auto px-5 md:px-8 pt-24 pb-20 md:pt-28 animate-page-enter">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <p className="text-xs font-medium text-[#A9761C] mb-2">{ui.tracking.kicker}</p>
        <h1 className="font-editorial text-[clamp(2.2rem,4vw,3.3rem)] font-semibold text-[#0C141C] leading-tight">
          {ui.tracking.title}
        </h1>
        <p className="mt-2.5 text-[15px] text-[#6E6A66]">{ui.tracking.subtitle}</p>
      </div>

      {/* Lookup Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-[24px] bg-white border border-[#0C141C]/[0.08] p-5 md:p-6 flex flex-col sm:flex-row gap-3 mb-6"
      >
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-[#6E6A66] absolute top-1/2 -translate-y-1/2 start-4 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            dir="ltr"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={ui.tracking.inputPlaceholder}
            aria-label={ui.tracking.inputLabel}
            className="w-full h-12 ps-11 pe-4 rounded-full bg-[#FFFFFF] border border-[#0C141C]/[0.1] text-sm text-[#0C141C] text-start focus:outline-none focus:border-[#E0AC3E] tabular-nums"
          />
        </div>
        <button
          type="submit"
          className="h-11 px-7 rounded-full bg-[#0C141C] text-white text-sm font-medium hover:bg-[#16222E] transition-colors whitespace-nowrap"
        >
          {ui.tracking.searchBtn}
        </button>
      </form>

      {/* Helpful sample & locally placed orders */}
      <div className="flex flex-wrap items-center justify-center gap-3 text-xs mb-10">
        <button
          type="button"
          onClick={() => performLookup(SAMPLE_TRACKING_ORDER.orderNumber)}
          className="text-[#A9761C] hover:underline font-medium"
        >
          {ui.tracking.trySample}
        </button>
        {orders.slice(0, 3).map((o) => (
          <button
            key={o.orderNumber}
            type="button"
            onClick={() => performLookup(o.orderNumber)}
            className="px-3 py-1 rounded-full bg-[#F2F2F2] text-[#0C141C] hover:bg-[#E6E2DA] tabular-nums"
          >
            {o.orderNumber}
          </button>
        ))}
      </div>

      {/* Results */}
      {searchedQuery && !result && (
        <div className="rounded-[24px] bg-white border border-[#0C141C]/[0.08] p-10 text-center">
          <h2 className="text-lg font-semibold text-[#0C141C]">{ui.tracking.notFoundTitle}</h2>
          <p className="text-sm text-[#6E6A66] mt-2 max-w-md mx-auto">{ui.tracking.notFoundBody}</p>
        </div>
      )}

      {result && (
        <div className="rounded-[24px] bg-white border border-[#0C141C]/[0.08] p-6 md:p-9 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#0C141C]/[0.08]">
            <div>
              <p className="text-xs text-[#A9761C] font-medium mb-1">{ui.tracking.demoBadge}</p>
              <h2 dir="ltr" className="text-2xl font-semibold text-[#0C141C] text-start tabular-nums">
                {result.orderNumber}
              </h2>
            </div>
            <div className="text-start sm:text-end">
              <p className="text-xs text-[#6E6A66]">{ui.tracking.orderDate}</p>
              <p className="text-sm font-semibold text-[#0C141C] mt-0.5">
                {formatDate(result.createdAtIso, locale)}
              </p>
            </div>
          </div>

          {/* Progress Timeline */}
          <ol className="space-y-6">
            {result.timeline.map((step) => (
              <li key={step.status} className="flex items-start gap-4">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                    step.completed
                      ? 'bg-[#E0AC3E] text-[#0C141C]'
                      : 'bg-[#F2F2F2] text-[#6E6A66] border border-[#0C141C]/10'
                  }`}
                >
                  {step.completed ? <Check className="w-4 h-4" strokeWidth={2.5} /> : null}
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p
                      className={`text-sm font-semibold ${
                        step.completed ? 'text-[#0C141C]' : 'text-[#6E6A66]'
                      }`}
                    >
                      {ui.tracking.statuses[step.status]}
                    </p>
                    {step.timestampIso && (
                      <span className="text-xs text-[#6E6A66] tabular-nums">
                        {formatDate(step.timestampIso, locale)}
                      </span>
                    )}
                  </div>
                  {step.note && (
                    <p className="text-xs text-[#6E6A66] mt-1">{t(step.note, locale)}</p>
                  )}
                </div>
              </li>
            ))}
          </ol>

          <div className="pt-6 border-t border-[#0C141C]/[0.08] grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-xs text-[#6E6A66]">{ui.tracking.governorate}</p>
              <p className="font-semibold text-[#0C141C] mt-0.5">
                {t(result.governorateName, locale)}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#6E6A66]">{ui.tracking.estimatedWindow}</p>
              <p className="font-semibold text-[#0C141C] mt-0.5">
                {t(result.estimatedDays, locale)}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#6E6A66]">{ui.cart.total}</p>
              <p className="font-semibold text-[#0C141C] mt-0.5 tabular-nums">
                {formatCurrency(result.totalEgp, locale)}
              </p>
            </div>
          </div>
        </div>
      )}

      <p className="mt-8 text-xs text-center text-[#6E6A66] leading-relaxed">
        {ui.tracking.backendNote}
      </p>
    </div>
  );
}
