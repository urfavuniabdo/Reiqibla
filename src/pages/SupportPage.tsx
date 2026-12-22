import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GENERAL_FAQS } from '../data/content';
import { EGYPT_GOVERNORATES } from '../config/shipping';
import { formatCurrency, t } from '../utils/format';

interface SupportPageProps {
  initialSection?: 'faq' | 'contact' | 'shipping';
}

export function SupportPage({ initialSection = 'faq' }: SupportPageProps) {
  const { locale, ui } = useApp();
  const [tab, setTab] = useState<'faq' | 'contact' | 'shipping'>(initialSection);
  const [openFaq, setOpenFaq] = useState<string | null>(GENERAL_FAQS[0].id);

  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [message, setMessage] = useState('');
  const [formState, setFormState] = useState<'idle' | 'success' | 'error'>('idle');

  useEffect(() => {
    setTab(initialSection);
  }, [initialSection]);

  const handleContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !contact.trim() || !message.trim()) {
      setFormState('error');
      return;
    }
    setFormState('success');
    setName('');
    setContact('');
    setMessage('');
  };

  return (
    <div className="max-w-[1040px] mx-auto px-5 md:px-8 pt-24 pb-20 md:pt-28 animate-page-enter">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <p className="text-xs font-medium text-[#A9761C] mb-2">{ui.support.kicker}</p>
        <h1 className="font-editorial text-[clamp(2.2rem,4vw,3.3rem)] font-semibold text-[#0C141C] leading-tight">
          {ui.support.title}
        </h1>
        <p className="mt-2.5 text-[15px] text-[#6E6A66]">{ui.support.subtitle}</p>
      </div>

      {/* Tabs */}
      <div className="flex justify-center mb-10">
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F2F2F2]">
          {(['faq', 'contact', 'shipping'] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                tab === key
                  ? 'bg-white text-[#0C141C] shadow-[0_1px_4px_rgba(12,20,28,0.08)]'
                  : 'text-[#6E6A66] hover:text-[#0C141C]'
              }`}
            >
              {ui.support.tabs[key]}
            </button>
          ))}
        </div>
      </div>

      {/* FAQ Accordion */}
      {tab === 'faq' && (
        <div className="max-w-[780px] mx-auto bg-white rounded-[24px] border border-[#0C141C]/[0.07] px-6 md:px-8 divide-y divide-[#0C141C]/[0.07]">
          {GENERAL_FAQS.map((faq) => {
            const open = openFaq === faq.id;
            return (
              <div key={faq.id}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(open ? null : faq.id)}
                  aria-expanded={open}
                  className="w-full py-5 flex items-center justify-between gap-4 text-start"
                >
                  <span className="text-[15px] font-semibold text-[#0C141C]">
                    {t(faq.question, locale)}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#A9761C] shrink-0 transition-transform duration-200 ${
                      open ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {open && (
                  <p className="pb-5 text-sm text-[#6E6A66] leading-[1.7]">
                    {t(faq.answer, locale)}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Contact Form */}
      {tab === 'contact' && (
        <form
          onSubmit={handleContact}
          noValidate
          className="max-w-[640px] mx-auto bg-white rounded-[24px] border border-[#0C141C]/[0.07] p-7 md:p-9 space-y-5"
        >
          <div>
            <label htmlFor="support-name" className="block text-xs font-semibold text-[#0C141C] mb-2">
              {ui.support.contactName}
            </label>
            <input
              id="support-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (formState !== 'idle') setFormState('idle');
              }}
              className="w-full h-11 px-4 rounded-xl border border-[#0C141C]/[0.14] text-sm focus:outline-none focus:border-[#E0AC3E]"
            />
          </div>
          <div>
            <label htmlFor="support-contact" className="block text-xs font-semibold text-[#0C141C] mb-2">
              {ui.support.contactEmailOrPhone}
            </label>
            <input
              id="support-contact"
              type="text"
              value={contact}
              onChange={(e) => {
                setContact(e.target.value);
                if (formState !== 'idle') setFormState('idle');
              }}
              className="w-full h-11 px-4 rounded-xl border border-[#0C141C]/[0.14] text-sm focus:outline-none focus:border-[#E0AC3E]"
            />
          </div>
          <div>
            <label htmlFor="support-msg" className="block text-xs font-semibold text-[#0C141C] mb-2">
              {ui.support.contactMessage}
            </label>
            <textarea
              id="support-msg"
              rows={4}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (formState !== 'idle') setFormState('idle');
              }}
              className="w-full p-4 rounded-xl border border-[#0C141C]/[0.14] text-sm focus:outline-none focus:border-[#E0AC3E]"
            />
          </div>
          {formState === 'error' && (
            <p className="text-xs text-[#9E2A2B]">{ui.support.contactError}</p>
          )}
          {formState === 'success' && (
            <p className="text-xs text-[#A9761C]">{ui.support.contactSuccess}</p>
          )}
          <button
            type="submit"
            className="w-full h-12 rounded-full bg-[#0C141C] text-white text-sm font-medium hover:bg-[#16222E] transition-colors"
          >
            {ui.support.contactSubmit}
          </button>
        </form>
      )}

      {/* Configurable Shipping Table */}
      {tab === 'shipping' && (
        <div className="bg-white rounded-[24px] border border-[#0C141C]/[0.07] overflow-hidden">
          <div className="p-6 border-b border-[#0C141C]/[0.07]">
            <h2 className="text-lg font-semibold text-[#0C141C]">
              {ui.support.shippingPreviewTitle}
            </h2>
            <p className="text-xs text-[#6E6A66] mt-1">{ui.support.shippingPreviewSubtitle}</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-sm">
              <thead className="bg-[#FFFFFF] text-xs text-[#6E6A66]">
                <tr>
                  <th className="py-3 px-6 text-start font-medium">{ui.support.govCol}</th>
                  <th className="py-3 px-6 text-start font-medium">{ui.support.regionCol}</th>
                  <th className="py-3 px-6 text-start font-medium">{ui.support.rateCol}</th>
                  <th className="py-3 px-6 text-start font-medium">{ui.support.timeCol}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0C141C]/[0.06]">
                {EGYPT_GOVERNORATES.map((gov) => (
                  <tr key={gov.id}>
                    <td className="py-3 px-6 font-medium text-[#0C141C]">{t(gov.name, locale)}</td>
                    <td className="py-3 px-6 text-[#6E6A66]">{t(gov.region, locale)}</td>
                    <td className="py-3 px-6 font-semibold text-[#0C141C] tabular-nums">
                      {formatCurrency(gov.shippingRateEgp, locale)}
                    </td>
                    <td className="py-3 px-6 text-[#6E6A66]">{t(gov.estimatedDays, locale)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
