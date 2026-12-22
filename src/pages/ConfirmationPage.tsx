import { useState } from 'react';
import { Check, CheckCircle2, Copy } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency, t } from '../utils/format';

interface ConfirmationPageProps {
  orderNumber: string;
}

export function ConfirmationPage({ orderNumber }: ConfirmationPageProps) {
  const { locale, ui, orders, navigate } = useApp();
  const [copied, setCopied] = useState(false);

  const order = orders.find((o) => o.orderNumber.toUpperCase() === orderNumber.toUpperCase());

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(orderNumber);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="max-w-[780px] mx-auto px-5 md:px-8 pt-24 pb-20 md:pt-28 animate-page-enter">
      <div className="text-center mb-10">
        <div className="w-14 h-14 rounded-full bg-[#F7F2E6] text-[#8C6A24] flex items-center justify-center mx-auto mb-5">
          <CheckCircle2 className="w-7 h-7" strokeWidth={1.6} aria-hidden="true" />
        </div>
        <p className="text-xs font-medium text-[#8C6A24] mb-2">{ui.confirmation.kicker}</p>
        <h1 className="font-editorial text-[clamp(2rem,4vw,3rem)] font-semibold text-[#0C141C] leading-tight">
          {ui.confirmation.title}
        </h1>
        <p className="mt-2.5 text-[15px] text-[#565F67] max-w-lg mx-auto">
          {ui.confirmation.subtitle}
        </p>
      </div>

      {/* Prominent copyable order number */}
      <div className="rounded-[24px] bg-white border border-[#0C141C]/[0.08] p-6 md:p-8 text-center mb-6">
        <p className="text-xs text-[#6E767E] mb-2">{ui.confirmation.orderNumberLabel}</p>
        <p
          dir="ltr"
          className="text-2xl md:text-3xl font-semibold tracking-wider text-[#0C141C] tabular-nums"
          data-testid="confirmed-order-number"
        >
          {orderNumber}
        </p>
        <button
          type="button"
          onClick={handleCopy}
          className="mt-4 h-9 px-4 rounded-full bg-[#F3EFE6] text-[#0C141C] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#E8E1D3] transition-colors"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-[#8C6A24]" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? ui.confirmation.copied : ui.confirmation.copy}</span>
        </button>
      </div>

      {order && (
        <div className="rounded-[24px] bg-white border border-[#0C141C]/[0.08] p-6 md:p-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-6 border-b border-[#0C141C]/[0.08] text-sm">
            <div>
              <h2 className="text-xs font-semibold text-[#8C6A24] mb-2">
                {ui.confirmation.deliveryDetails}
              </h2>
              <p className="font-semibold text-[#0C141C]">{order.customer.fullName}</p>
              <p dir="ltr" className="text-[#565F67] mt-0.5 text-start tabular-nums">
                {order.customer.phone}
              </p>
              <p className="text-[#565F67] mt-0.5">
                {t(order.governorateName, locale)} — {order.customer.address}
              </p>
            </div>
            <div>
              <h2 className="text-xs font-semibold text-[#8C6A24] mb-2">
                {ui.confirmation.paymentMethod}
              </h2>
              <p className="font-semibold text-[#0C141C]">{ui.confirmation.codValue}</p>
              <p className="text-[#565F67] mt-0.5">{t(order.estimatedDays, locale)}</p>
            </div>
          </div>

          <div>
            <h2 className="text-xs font-semibold text-[#8C6A24] mb-3">
              {ui.confirmation.itemsSummary}
            </h2>
            <ul className="divide-y divide-[#0C141C]/[0.06] text-sm">
              {order.items.map((item) => (
                <li key={item.key} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-medium text-[#0C141C]">{t(item.productName, locale)}</p>
                    <p className="text-xs text-[#6E767E]">
                      {t(item.variantLabel, locale)}
                      {item.ringSize ? ` · ${item.ringSize}` : ''} × {item.quantity}
                    </p>
                  </div>
                  <span className="font-semibold text-[#0C141C] tabular-nums">
                    {formatCurrency(item.unitPriceEgp * item.quantity, locale)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-4 pt-4 border-t border-[#0C141C]/[0.08] space-y-1.5 text-sm">
              <div className="flex justify-between text-[#565F67]">
                <span>{ui.cart.subtotal}</span>
                <span className="tabular-nums">{formatCurrency(order.subtotalEgp, locale)}</span>
              </div>
              <div className="flex justify-between text-[#565F67]">
                <span>{ui.cart.shipping}</span>
                <span className="tabular-nums">{formatCurrency(order.shippingEgp, locale)}</span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#0C141C] pt-1">
                <span>{ui.cart.total}</span>
                <span className="tabular-nums">{formatCurrency(order.totalEgp, locale)}</span>
              </div>
            </div>
          </div>

          <p className="rounded-xl bg-[#F7F2E6] px-4 py-3 text-xs text-[#6E531A]">
            {ui.confirmation.demoNotice}
          </p>
        </div>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
        <button
          type="button"
          onClick={() => navigate({ name: 'tracking', orderNumber })}
          className="h-12 px-7 rounded-full bg-[#0C141C] text-white text-sm font-medium hover:bg-[#16222E] transition-colors"
        >
          {ui.confirmation.trackCta}
        </button>
        <button
          type="button"
          onClick={() => navigate({ name: 'home' })}
          className="h-12 px-7 rounded-full border border-[#0C141C]/15 text-[#0C141C] text-sm font-medium hover:border-[#C89E46] transition-colors"
        >
          {ui.confirmation.backHome}
        </button>
      </div>
    </div>
  );
}
