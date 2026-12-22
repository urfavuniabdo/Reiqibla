import { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useCms } from '../context/CmsContext';
import { INTEGRATION_FLAGS } from '../config/integration';
import { isValidEmail } from '../utils/commerce';
import { t } from '../utils/format';
import { BrandMark, OrbitalArcs } from './BrandMark';

export function Footer() {
  const { locale, isRtl, ui, navigate } = useApp();
  const { cms } = useCms();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const DirArrow = isRtl ? ArrowLeft : ArrowRight;

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setStatus('error');
      return;
    }
    try {
      const existing = JSON.parse(
        window.localStorage.getItem(INTEGRATION_FLAGS.storageKeys.newsletter) || '[]'
      ) as string[];
      if (!existing.includes(email.trim().toLowerCase())) {
        window.localStorage.setItem(
          INTEGRATION_FLAGS.storageKeys.newsletter,
          JSON.stringify([...existing, email.trim().toLowerCase()])
        );
      }
    } catch {
      // Ignore storage error
    }
    setEmail('');
    setStatus('success');
  };

  return (
    <footer className="relative bg-[#FAF9F6] border-t border-[#0C141C]/[0.08] overflow-hidden">
      <OrbitalArcs variant="footer" className="absolute inset-0 w-full h-full opacity-55" />

      <div className="relative max-w-[1160px] mx-auto px-5 md:px-8 pt-16 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-14 border-b border-[#0C141C]/[0.07]">
          {/* Brand + Newsletter */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <BrandMark className="text-[22px]" />
              <p className="text-sm text-[#565F67] mt-3 max-w-sm leading-relaxed">
                {t(cms.siteTexts.footer.newsletterSubtitle, locale)}
              </p>
            </div>

            <form onSubmit={handleNewsletter} className="max-w-sm" noValidate>
              <div className="flex items-center border-b border-[#0C141C]/20 focus-within:border-[#C89E46] transition-colors pb-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (status !== 'idle') setStatus('idle');
                  }}
                  placeholder={ui.footer.newsletterPlaceholder}
                  aria-label={ui.footer.newsletterPlaceholder}
                  className="w-full bg-transparent text-sm text-[#0C141C] placeholder:text-[#6E767E] focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label={ui.footer.newsletterTitle}
                  className="w-9 h-9 rounded-full bg-[#0C141C] text-white inline-flex items-center justify-center shrink-0 hover:bg-[#C89E46] transition-colors"
                >
                  <DirArrow className="w-4 h-4" />
                </button>
              </div>
              {status === 'error' && (
                <p className="text-xs text-[#9E2A2B] mt-2">{ui.footer.newsletterError}</p>
              )}
              {status === 'success' && (
                <p className="text-xs text-[#8C6A24] mt-2">{ui.footer.newsletterSuccess}</p>
              )}
            </form>
          </div>

          {/* Navigation columns */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8 text-sm">
            <div>
              <h3 className="font-semibold text-[#0C141C] mb-4">{ui.footer.linksStore}</h3>
              <ul className="space-y-2.5 text-[#565F67]">
                <li>
                  <button
                    type="button"
                    onClick={() => navigate({ name: 'shop', category: 'all' })}
                    className="hover:text-[#0C141C] transition-colors"
                  >
                    {ui.nav.shop}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate({ name: 'category', slug: 'watches' })}
                    className="hover:text-[#0C141C] transition-colors"
                  >
                    {ui.nav.watches}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate({ name: 'category', slug: 'tasbih-rings' })}
                    className="hover:text-[#0C141C] transition-colors"
                  >
                    {ui.nav.rings}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate({ name: 'category', slug: 'other-accessories' })}
                    className="hover:text-[#0C141C] transition-colors"
                  >
                    {ui.nav.accessories}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate({ name: 'ecosystem' })}
                    className="hover:text-[#0C141C] transition-colors"
                  >
                    {ui.nav.ecosystem}
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-[#0C141C] mb-4">{ui.footer.linksHelp}</h3>
              <ul className="space-y-2.5 text-[#565F67]">
                <li>
                  <button
                    type="button"
                    onClick={() => navigate({ name: 'tracking' })}
                    className="hover:text-[#0C141C] transition-colors"
                  >
                    {ui.nav.track}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate({ name: 'support', section: 'faq' })}
                    className="hover:text-[#0C141C] transition-colors"
                  >
                    {ui.support.tabs.faq}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate({ name: 'support', section: 'contact' })}
                    className="hover:text-[#0C141C] transition-colors"
                  >
                    {ui.support.tabs.contact}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate({ name: 'about' })}
                    className="hover:text-[#0C141C] transition-colors"
                  >
                    {ui.nav.about}
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-[#0C141C] mb-4">{ui.footer.linksLegal}</h3>
              <ul className="space-y-2.5 text-[#565F67]">
                <li>
                  <button
                    type="button"
                    onClick={() => navigate({ name: 'policy', type: 'shipping-returns' })}
                    className="hover:text-[#0C141C] transition-colors"
                  >
                    {ui.footer.shippingReturns}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate({ name: 'policy', type: 'privacy' })}
                    className="hover:text-[#0C141C] transition-colors"
                  >
                    {ui.footer.privacy}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate({ name: 'policy', type: 'terms' })}
                    className="hover:text-[#0C141C] transition-colors"
                  >
                    {ui.footer.terms}
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom bar — preserves original iQibla Egypt social presence & brand phrases */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[#6E767E]">
          <span>{t(cms.siteTexts.footer.copyright, locale)}</span>
          <div className="flex items-center gap-5">
            <span>Instagram</span>
            <span>TikTok</span>
            <span>Facebook</span>
            <span>WhatsApp</span>
          </div>
          <span className="tracking-wider uppercase text-[11px]">{t(cms.siteTexts.brandTagline, locale)}</span>
        </div>
      </div>
    </footer>
  );
}
