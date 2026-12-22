import { useMemo, useState } from 'react';
import { Banknote, ChevronDown, Info, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useCms } from '../context/CmsContext';
import { EGYPT_GOVERNORATES, SHIPPING_CONFIG } from '../config/shipping';
import { getVariantById } from '../data/products';
import {
  calculateOrderTotals,
  validateCheckoutForm,
  type CheckoutValidationErrors,
} from '../utils/commerce';
import { formatCurrency, t } from '../utils/format';
import { SmartImage } from '../components/SmartImage';

export function CheckoutPage() {
  const { locale, ui, cart, submitOrder, navigate } = useApp();
  const { getProductById } = useCms();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [governorateId, setGovernorateId] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [govSearch, setGovSearch] = useState('');
  const [govDropdownOpen, setGovDropdownOpen] = useState(false);
  const [errors, setErrors] = useState<CheckoutValidationErrors>({});

  const selectedGov = useMemo(
    () => EGYPT_GOVERNORATES.find((g) => g.id === governorateId) ?? null,
    [governorateId]
  );

  const filteredGovs = useMemo(() => {
    const q = govSearch.trim().toLowerCase();
    if (!q) return EGYPT_GOVERNORATES;
    return EGYPT_GOVERNORATES.filter(
      (g) =>
        g.name.ar.toLowerCase().includes(q) ||
        g.name.en.toLowerCase().includes(q) ||
        g.region.ar.toLowerCase().includes(q) ||
        g.region.en.toLowerCase().includes(q)
    );
  }, [govSearch]);

  const { subtotalEgp, shippingEgp, totalEgp } = useMemo(
    () => calculateOrderTotals(cart, selectedGov),
    [cart, selectedGov]
  );

  if (cart.length === 0) {
    return (
      <div className="max-w-[640px] mx-auto px-5 py-24 text-center animate-page-enter">
        <h1 className="font-editorial text-3xl font-semibold text-[#0C141C]">
          {ui.cart.emptyTitle}
        </h1>
        <p className="text-sm text-[#565F67] mt-2">{ui.cart.emptyBody}</p>
        <button
          type="button"
          onClick={() => navigate({ name: 'shop', category: 'all' })}
          className="mt-6 h-11 px-7 rounded-full bg-[#0C141C] text-white text-sm font-medium"
        >
          {ui.cart.browseShop}
        </button>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateCheckoutForm({
      fullName,
      phone,
      governorateId,
      address,
      notes,
    });
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    const order = submitOrder({
      fullName: fullName.trim(),
      phone: phone.trim(),
      governorateId,
      address: address.trim(),
      notes: notes.trim() || undefined,
    });
    navigate({ name: 'confirmation', orderNumber: order.orderNumber });
  };

  const inputClass = (hasError: boolean) =>
    `w-full h-12 px-4 rounded-xl bg-white border text-sm text-[#0C141C] placeholder:text-[#6E767E] transition-colors focus:outline-none ${
      hasError ? 'border-[#9E2A2B]' : 'border-[#0C141C]/[0.14] focus:border-[#C89E46]'
    }`;

  return (
    <div className="max-w-[1160px] mx-auto px-5 md:px-8 pt-24 pb-20 md:pt-28 animate-page-enter">
      <div className="max-w-2xl mb-8">
        <p className="text-xs font-medium text-[#8C6A24] mb-2">{ui.checkout.kicker}</p>
        <h1 className="font-editorial text-[clamp(2.2rem,4vw,3.2rem)] font-semibold text-[#0C141C] leading-tight">
          {ui.checkout.title}
        </h1>
        <p className="mt-2 text-[15px] text-[#565F67]">{ui.checkout.subtitle}</p>
      </div>

      {/* Transparent demo-mode notice */}
      <div className="mb-10 rounded-2xl bg-[#F7F2E6] px-5 py-4 flex items-start gap-3 text-xs text-[#6E531A]">
        <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <span className="font-semibold">{ui.checkout.demoBannerTitle}: </span>
          <span>{ui.checkout.demoBannerBody}</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Form Fields */}
        <div className="lg:col-span-7 space-y-6 bg-white rounded-[24px] p-6 md:p-9 border border-[#0C141C]/[0.07]">
          {/* Full Name */}
          <div>
            <label htmlFor="checkout-name" className="block text-xs font-semibold text-[#0C141C] mb-2">
              {ui.checkout.fullName}
            </label>
            <input
              id="checkout-name"
              type="text"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
              }}
              placeholder={ui.checkout.fullNamePlaceholder}
              className={inputClass(Boolean(errors.fullName))}
            />
            {errors.fullName && (
              <p className="text-xs text-[#9E2A2B] mt-1.5">{ui.checkout.errors[errors.fullName]}</p>
            )}
          </div>

          {/* Egyptian Phone */}
          <div>
            <label htmlFor="checkout-phone" className="block text-xs font-semibold text-[#0C141C] mb-2">
              {ui.checkout.phone}
            </label>
            <input
              id="checkout-phone"
              type="tel"
              dir="ltr"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
              }}
              placeholder={ui.checkout.phonePlaceholder}
              className={`${inputClass(Boolean(errors.phone))} text-start tabular-nums`}
            />
            {errors.phone && (
              <p className="text-xs text-[#9E2A2B] mt-1.5">{ui.checkout.errors[errors.phone]}</p>
            )}
          </div>

          {/* Searchable Governorate Selector */}
          <div className="relative">
            <label className="block text-xs font-semibold text-[#0C141C] mb-2">
              {ui.checkout.governorate}
            </label>
            <button
              type="button"
              onClick={() => setGovDropdownOpen((o) => !o)}
              aria-expanded={govDropdownOpen}
              className={`${inputClass(Boolean(errors.governorateId))} flex items-center justify-between text-start`}
            >
              <span className={selectedGov ? 'text-[#0C141C]' : 'text-[#6E767E]'}>
                {selectedGov ? t(selectedGov.name, locale) : ui.checkout.selectGovernorate}
              </span>
              <ChevronDown className="w-4 h-4 text-[#6E767E]" aria-hidden="true" />
            </button>

            {govDropdownOpen && (
              <div className="absolute inset-x-0 mt-2 z-20 rounded-2xl bg-white border border-[#0C141C]/[0.12] shadow-[0_18px_40px_rgba(12,20,28,0.12)] overflow-hidden">
                <div className="p-2.5 border-b border-[#0C141C]/[0.07] flex items-center gap-2">
                  <Search className="w-4 h-4 text-[#6E767E] ms-2" aria-hidden="true" />
                  <input
                    type="search"
                    value={govSearch}
                    onChange={(e) => setGovSearch(e.target.value)}
                    placeholder={ui.checkout.governorateSearchPlaceholder}
                    className="w-full h-8 text-sm bg-transparent focus:outline-none"
                  />
                </div>
                <ul className="max-h-60 overflow-y-auto divide-y divide-[#0C141C]/[0.05]">
                  {filteredGovs.map((gov) => (
                    <li key={gov.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setGovernorateId(gov.id);
                          setGovDropdownOpen(false);
                          setGovSearch('');
                          if (errors.governorateId) {
                            setErrors((prev) => ({ ...prev, governorateId: undefined }));
                          }
                        }}
                        className="w-full px-4 py-2.5 flex items-center justify-between text-start text-sm hover:bg-[#F7F2E6] transition-colors"
                      >
                        <span>
                          <span className="font-medium text-[#0C141C]">{t(gov.name, locale)}</span>
                          <span className="text-xs text-[#6E767E] ms-2">
                            {t(gov.region, locale)}
                          </span>
                        </span>
                        <span className="text-xs font-medium text-[#8C6A24] tabular-nums">
                          {formatCurrency(gov.shippingRateEgp, locale)}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {errors.governorateId && (
              <p className="text-xs text-[#9E2A2B] mt-1.5">
                {ui.checkout.errors[errors.governorateId]}
              </p>
            )}
          </div>

          {/* Address */}
          <div>
            <label htmlFor="checkout-address" className="block text-xs font-semibold text-[#0C141C] mb-2">
              {ui.checkout.address}
            </label>
            <textarea
              id="checkout-address"
              rows={3}
              value={address}
              onChange={(e) => {
                setAddress(e.target.value);
                if (errors.address) setErrors((prev) => ({ ...prev, address: undefined }));
              }}
              placeholder={ui.checkout.addressPlaceholder}
              className={`w-full p-4 rounded-xl bg-white border text-sm text-[#0C141C] placeholder:text-[#6E767E] transition-colors focus:outline-none ${
                errors.address ? 'border-[#9E2A2B]' : 'border-[#0C141C]/[0.14] focus:border-[#C89E46]'
              }`}
            />
            {errors.address && (
              <p className="text-xs text-[#9E2A2B] mt-1.5">{ui.checkout.errors[errors.address]}</p>
            )}
          </div>

          {/* Optional notes */}
          <div>
            <label htmlFor="checkout-notes" className="block text-xs font-semibold text-[#0C141C] mb-2">
              {ui.checkout.notes}
            </label>
            <input
              id="checkout-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={ui.checkout.notesPlaceholder}
              className={inputClass(false)}
            />
          </div>

          {/* COD payment method */}
          <div className="pt-4 border-t border-[#0C141C]/[0.08]">
            <p className="text-xs font-semibold text-[#0C141C] mb-3">
              {ui.checkout.paymentMethodTitle}
            </p>
            <div className="rounded-2xl border border-[#C89E46] bg-[#F7F2E6]/60 p-4 flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-full bg-[#C89E46]/20 text-[#8C6A24] flex items-center justify-center shrink-0">
                <Banknote className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#0C141C]">{ui.checkout.codTitle}</p>
                <p className="text-xs text-[#565F67] mt-0.5 leading-relaxed">
                  {ui.checkout.codSubtitle}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Order Summary */}
        <aside className="lg:col-span-5 rounded-[24px] bg-white border border-[#0C141C]/[0.07] p-6 md:p-8 space-y-6 lg:sticky lg:top-24">
          <h2 className="text-lg font-semibold text-[#0C141C]">{ui.checkout.summaryTitle}</h2>

          <ul className="divide-y divide-[#0C141C]/[0.07]">
            {cart.map((item) => {
              const product = getProductById(item.productId);
              if (!product) return null;
              const variant = getVariantById(product, item.variantId);
              return (
                <li key={item.key} className="py-3.5 first:pt-0 flex items-center gap-3.5">
                  <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0">
                    <SmartImage
                      src={variant.image}
                      alt={t(product.name, locale)}
                      tintClass={variant.tintClass}
                      tone="dark"
                      className="w-full h-full"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[#0C141C] truncate">
                      {t(product.name, locale)}
                    </p>
                    <p className="text-xs text-[#6E767E]">
                      {t(variant.colorName, locale)}
                      {item.ringSize ? ` · ${item.ringSize}` : ''} × {item.quantity}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-[#0C141C] tabular-nums shrink-0">
                    {formatCurrency(item.unitPriceEgp * item.quantity, locale)}
                  </span>
                </li>
              );
            })}
          </ul>

          <div className="pt-4 border-t border-[#0C141C]/[0.08] space-y-2.5 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-[#565F67]">{ui.cart.subtotal}</span>
              <span className="font-medium text-[#0C141C] tabular-nums">
                {formatCurrency(subtotalEgp, locale)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#565F67]">{ui.cart.shipping}</span>
              <span className="font-medium text-[#0C141C] tabular-nums">
                {selectedGov
                  ? shippingEgp === 0
                    ? locale === 'ar'
                      ? 'مجاني'
                      : 'Free'
                    : formatCurrency(shippingEgp, locale)
                  : ui.cart.shippingCalc}
              </span>
            </div>
            {selectedGov && (
              <div className="flex items-center justify-between text-xs text-[#6E767E]">
                <span>{ui.checkout.estimatedDelivery}</span>
                <span>{t(selectedGov.estimatedDays, locale)}</span>
              </div>
            )}
            <div className="pt-3 border-t border-[#0C141C]/[0.08] flex items-center justify-between text-lg font-semibold text-[#0C141C]">
              <span>{ui.cart.total}</span>
              <span className="tabular-nums">{formatCurrency(totalEgp, locale)}</span>
            </div>
          </div>

          <p className="text-[11px] text-[#6E767E] leading-relaxed">
            {t(SHIPPING_CONFIG.ratesNotice, locale)}
          </p>

          <button
            type="submit"
            className="w-full h-12 rounded-full bg-[#0C141C] text-white text-sm font-medium hover:bg-[#16222E] transition-colors"
          >
            {ui.checkout.submitOrder}
          </button>
        </aside>
      </form>
    </div>
  );
}
