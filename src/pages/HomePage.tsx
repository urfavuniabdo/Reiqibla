import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { CmsSection } from '../types/cms';
import { useApp } from '../context/AppContext';
import { useCms } from '../context/CmsContext';
import { parseHashToRoute } from '../utils/router';
import { t } from '../utils/format';
import { AmbientFilm } from '../components/AmbientFilm';
import { Reveal } from '../components/Reveal';

function isExternalUrl(target: string): boolean {
  return target.startsWith('https://') || target.startsWith('http://');
}

export function HomePage() {
  const { locale, isRtl, navigate } = useApp();
  const { getSectionsForPage } = useCms();
  const Chevron = isRtl ? ChevronLeft : ChevronRight;
  const sections = getSectionsForPage('home');

  const handleCtaClick = (targetRoute: string) => {
    const trimmed = targetRoute.trim();
    if (!trimmed) return;
    if (isExternalUrl(trimmed)) {
      window.open(trimmed, '_blank', 'noopener,noreferrer');
      return;
    }
    navigate(parseHashToRoute(trimmed.startsWith('#') ? trimmed : `#${trimmed.startsWith('/') ? trimmed : `/${trimmed}`}`));
  };

  // Group contiguous promo-grid-item sections into balanced architectural grids
  const blocks: Array<{ type: 'single'; section: CmsSection } | { type: 'promo-grid'; items: CmsSection[] }> = [];
  for (const section of sections) {
    if (section.layout === 'promo-grid-item') {
      const last = blocks[blocks.length - 1];
      if (last && last.type === 'promo-grid') {
        last.items.push(section);
      } else {
        blocks.push({ type: 'promo-grid', items: [section] });
      }
    } else {
      blocks.push({ type: 'single', section });
    }
  }

  return (
    <div className="bg-[var(--color-alabaster,#FAF9F6)] text-[var(--color-obsidian,#0C141C)]">
      {blocks.map((block, blockIdx) => {
        if (block.type === 'promo-grid') {
          return (
            <section key={`promo-grid-${blockIdx}`} className="bg-[var(--color-canvas,#FFFFFF)] p-3 md:p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                {block.items.map((item) => {
                  const isDark = item.tone === 'dark';
                  const isCustom = item.tone === 'custom';
                  const isFullSpan = item.span === 'full';
                  const cardBg = isCustom && item.bgColor ? item.bgColor : undefined;
                  const cardText = isCustom && item.textColor ? item.textColor : undefined;
                  const accent = item.accentColor || (isDark ? 'var(--color-gold-light,#DFBD74)' : 'var(--color-gold-ink,#8C6A24)');

                  return (
                    <article
                      key={item.id}
                      style={{ backgroundColor: cardBg, color: cardText }}
                      className={`group relative overflow-hidden flex flex-col ${
                        isFullSpan
                          ? 'md:col-span-2 min-h-[420px] md:min-h-[480px] justify-end'
                          : 'min-h-[520px] md:min-h-[580px] justify-start'
                      } ${
                        !cardBg
                          ? isDark
                            ? 'bg-[var(--color-obsidian-deep,#05090D)] text-white'
                            : 'bg-[var(--color-sand,#F2EDE3)] text-[var(--color-obsidian,#0C141C)]'
                          : ''
                      }`}
                    >
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.imageAlt ? t(item.imageAlt, locale) : t(item.headline, locale)}
                          loading="lazy"
                          className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                        />
                      )}
                      <div
                        aria-hidden="true"
                        className={`absolute inset-0 ${
                          isFullSpan
                            ? isDark
                              ? 'bg-gradient-to-t from-[#05090D]/90 via-[#05090D]/32 to-transparent'
                              : 'bg-gradient-to-t from-[#FAF9F6]/94 via-[#FAF9F6]/52 to-transparent'
                            : isDark
                              ? 'bg-gradient-to-b from-[#05090D]/90 via-[#05090D]/28 to-[#05090D]/45'
                              : 'bg-gradient-to-b from-[#FAF9F6]/94 via-[#FAF9F6]/52 to-transparent'
                        }`}
                      />
                      <div className="relative z-10 p-8 md:p-12 text-center max-w-md mx-auto">
                        <p
                          style={{ color: accent }}
                          className="text-xs font-semibold tracking-[0.18em] uppercase mb-2.5"
                        >
                          {t(item.eyebrow, locale)}
                        </p>
                        <h3 className="font-editorial text-[clamp(1.85rem,3vw,2.7rem)] leading-[1.1]">
                          {t(item.headline, locale)}
                        </h3>
                        <p className={`mt-2.5 text-sm leading-relaxed ${isDark ? 'text-white/80' : 'opacity-80'}`}>
                          {t(item.body, locale)}
                        </p>
                        {(item.primaryCta || item.secondaryCta) && (
                          <div className="mt-6 flex items-center justify-center gap-5 text-sm font-medium">
                            {item.primaryCta && (
                              <button
                                type="button"
                                onClick={() => handleCtaClick(item.primaryCta!.targetRoute)}
                                className={`apple-link ${isDark ? 'text-white' : 'text-[var(--color-obsidian,#0C141C)]'}`}
                              >
                                <span>{t(item.primaryCta.label, locale)}</span>
                                <Chevron className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                              </button>
                            )}
                            {item.secondaryCta && (
                              <button
                                type="button"
                                onClick={() => handleCtaClick(item.secondaryCta!.targetRoute)}
                                style={{ color: accent }}
                                className="apple-link"
                              >
                                <span>{t(item.secondaryCta.label, locale)}</span>
                                <Chevron className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        }

        const section = block.section;
        const isDark = section.tone === 'dark';
        const isCustom = section.tone === 'custom';
        const accent =
          section.accentColor ||
          (isDark ? 'var(--color-gold-light,#DFBD74)' : 'var(--color-gold-ink,#8C6A24)');

        if (section.layout === 'hero-dark') {
          return (
            <AmbientFilm
              key={section.id}
              src={section.image || ''}
              alt={section.imageAlt ? t(section.imageAlt, locale) : t(section.headline, locale)}
              tone="dark"
              filmCaption={section.filmCaption ? t(section.filmCaption, locale) : undefined}
              className="min-h-[92vh] md:min-h-[96vh] flex items-center"
              overlayClassName="bg-gradient-to-b from-[#05090D]/62 via-[#05090D]/16 to-[#05090D]/86"
            >
              <div className="max-w-[920px] mx-auto px-6 pt-28 pb-24 text-center flex flex-col items-center justify-center min-h-[92vh] md:min-h-[96vh]">
                <p
                  dir="ltr"
                  style={{ color: accent }}
                  className="text-xs md:text-[13px] font-medium tracking-[0.22em] uppercase mb-4"
                >
                  {t(section.eyebrow, locale)}
                </p>
                <h1
                  style={isCustom && section.textColor ? { color: section.textColor } : undefined}
                  className="font-editorial text-[clamp(2.9rem,6.4vw,5.8rem)] leading-[1.04] tracking-tight text-white text-balance"
                >
                  {t(section.headline, locale)}
                </h1>
                <p className="mt-5 max-w-xl text-base md:text-lg text-white/78 leading-relaxed">
                  {t(section.body, locale)}
                </p>
                {(section.primaryCta || section.secondaryCta) && (
                  <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                    {section.primaryCta && (
                      <button
                        type="button"
                        onClick={() => handleCtaClick(section.primaryCta!.targetRoute)}
                        style={{ backgroundColor: section.accentColor || 'var(--color-gold,#C89E46)' }}
                        className="h-11 px-7 rounded-full text-[#05090D] text-sm font-semibold hover:brightness-110 transition-all"
                      >
                        {t(section.primaryCta.label, locale)}
                      </button>
                    )}
                    {section.secondaryCta && (
                      <button
                        type="button"
                        onClick={() => handleCtaClick(section.secondaryCta!.targetRoute)}
                        className="h-11 px-7 rounded-full border border-white/30 text-white text-sm font-medium hover:bg-white/10 transition-colors"
                      >
                        {t(section.secondaryCta.label, locale)}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </AmbientFilm>
          );
        }

        if (section.layout === 'split-showcase') {
          const reverse = section.imagePosition === 'start';
          return (
            <section
              key={section.id}
              style={{
                backgroundColor: isCustom && section.bgColor ? section.bgColor : undefined,
                color: isCustom && section.textColor ? section.textColor : undefined,
              }}
              className={`border-t-4 border-white overflow-hidden ${
                isCustom && section.bgColor
                  ? ''
                  : isDark
                    ? 'bg-[var(--color-obsidian,#0C141C)] text-white'
                    : section.tone === 'sand'
                      ? 'bg-[var(--color-sand,#F2EDE3)] text-[var(--color-obsidian,#0C141C)]'
                      : 'bg-[var(--color-alabaster,#FAF9F6)] text-[var(--color-obsidian,#0C141C)]'
              }`}
            >
              <div className="w-full grid grid-cols-1 lg:grid-cols-12 items-stretch lg:min-h-[600px]">
                <Reveal
                  className={`lg:col-span-5 px-6 sm:px-10 md:px-14 py-12 lg:py-16 flex flex-col justify-center items-start text-start ${
                    reverse ? 'lg:order-2' : ''
                  }`}
                >
                  <p
                    dir="ltr"
                    style={{ color: accent }}
                    className="text-xs md:text-[13px] font-semibold tracking-[0.2em] uppercase mb-3"
                  >
                    {t(section.eyebrow, locale)}
                  </p>
                  <h2 className="font-editorial text-[clamp(2.2rem,4vw,3.9rem)] leading-[1.08] text-balance">
                    {t(section.headline, locale)}
                  </h2>
                  <p
                    className={`mt-4 max-w-md text-base md:text-[17px] leading-relaxed text-pretty ${
                      isDark ? 'text-white/75' : 'opacity-80'
                    }`}
                  >
                    {t(section.body, locale)}
                  </p>
                  {(section.primaryCta || section.secondaryCta) && (
                    <div className="mt-8 flex flex-wrap items-center gap-5">
                      {section.primaryCta && (
                        <button
                          type="button"
                          onClick={() => handleCtaClick(section.primaryCta!.targetRoute)}
                          className={`h-11 px-7 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
                            isDark
                              ? 'bg-[var(--color-gold,#C89E46)] text-[#05090D] hover:brightness-110'
                              : 'bg-[var(--color-obsidian,#0C141C)] text-white hover:opacity-90'
                          }`}
                        >
                          {t(section.primaryCta.label, locale)}
                        </button>
                      )}
                      {section.secondaryCta && (
                        <button
                          type="button"
                          onClick={() => handleCtaClick(section.secondaryCta!.targetRoute)}
                          className={`apple-link h-11 px-2 text-sm font-semibold whitespace-nowrap ${
                            isDark ? 'text-white' : 'text-[var(--color-obsidian,#0C141C)]'
                          }`}
                        >
                          <span>{t(section.secondaryCta.label, locale)}</span>
                          <Chevron className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  )}
                </Reveal>

                <div
                  className={`lg:col-span-7 relative min-h-[300px] sm:min-h-[400px] lg:min-h-full overflow-hidden bg-[#EAE5DC] ${
                    reverse ? 'lg:order-1' : ''
                  }`}
                >
                  {section.image && (
                    <img
                      src={section.image}
                      alt={section.imageAlt ? t(section.imageAlt, locale) : t(section.headline, locale)}
                      loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover object-center"
                    />
                  )}
                </div>
              </div>
            </section>
          );
        }

        if (section.layout === 'ambient-band') {
          return (
            <AmbientFilm
              key={section.id}
              src={section.image || ''}
              alt={section.imageAlt ? t(section.imageAlt, locale) : t(section.headline, locale)}
              tone={isDark ? 'dark' : 'light'}
              loading="lazy"
              filmCaption={section.filmCaption ? t(section.filmCaption, locale) : undefined}
              className="min-h-[76vh] md:min-h-[84vh] flex items-center border-t-4 border-white"
              overlayClassName={
                isDark
                  ? 'bg-gradient-to-b from-[#05090D]/78 via-[#05090D]/28 to-[#05090D]/82'
                  : 'bg-gradient-to-b from-[#FAF9F6]/82 via-[#FAF9F6]/42 to-[#FAF9F6]/86'
              }
            >
              <div className="max-w-[820px] mx-auto px-6 py-24 text-center flex flex-col items-center justify-center min-h-[76vh] md:min-h-[84vh]">
                <p
                  dir="ltr"
                  style={{ color: accent }}
                  className="text-xs md:text-[13px] font-medium tracking-[0.2em] uppercase mb-3"
                >
                  {t(section.eyebrow, locale)}
                </p>
                <h2
                  className={`font-editorial text-[clamp(2.4rem,5.2vw,4.5rem)] leading-[1.06] text-balance ${
                    isDark ? 'text-white' : 'text-[var(--color-obsidian,#0C141C)]'
                  }`}
                >
                  {t(section.headline, locale)}
                </h2>
                <p
                  className={`mt-4 max-w-lg text-base md:text-lg leading-relaxed ${
                    isDark ? 'text-white/76' : 'text-[#414B54]'
                  }`}
                >
                  {t(section.body, locale)}
                </p>
                {(section.primaryCta || section.secondaryCta) && (
                  <div className="mt-7 flex flex-wrap items-center justify-center gap-5">
                    {section.primaryCta && (
                      <button
                        type="button"
                        onClick={() => handleCtaClick(section.primaryCta!.targetRoute)}
                        className={`h-11 px-7 rounded-full text-sm font-semibold transition-colors ${
                          isDark
                            ? 'bg-white text-[#0C141C] hover:bg-[#F2EDE3]'
                            : 'bg-[#0C141C] text-white hover:opacity-90'
                        }`}
                      >
                        {t(section.primaryCta.label, locale)}
                      </button>
                    )}
                    {section.secondaryCta && (
                      <button
                        type="button"
                        onClick={() => handleCtaClick(section.secondaryCta!.targetRoute)}
                        style={{ color: accent }}
                        className="apple-link h-11 px-2 text-sm font-medium"
                      >
                        <span>{t(section.secondaryCta.label, locale)}</span>
                        <Chevron className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            </AmbientFilm>
          );
        }

        if (section.layout === 'editorial-text') {
          return (
            <section
              key={section.id}
              style={{
                backgroundColor: isCustom && section.bgColor ? section.bgColor : undefined,
                color: isCustom && section.textColor ? section.textColor : undefined,
              }}
              className={`py-20 md:py-28 border-t border-[#0C141C]/[0.06] ${
                isCustom && section.bgColor
                  ? ''
                  : isDark
                    ? 'bg-[var(--color-obsidian,#0C141C)] text-white'
                    : section.tone === 'sand'
                      ? 'bg-[var(--color-sand,#F2EDE3)] text-[var(--color-obsidian,#0C141C)]'
                      : 'bg-[var(--color-alabaster,#FAF9F6)] text-[var(--color-obsidian,#0C141C)]'
              }`}
            >
              <Reveal className="max-w-[820px] mx-auto px-6 text-center space-y-5">
                {section.eyebrow && (
                  <p
                    style={{ color: accent }}
                    className="text-xs font-semibold tracking-[0.22em] uppercase"
                  >
                    {t(section.eyebrow, locale)}
                  </p>
                )}
                <h2 className="font-editorial text-[clamp(2rem,4.4vw,3.4rem)] leading-[1.08] text-balance">
                  {t(section.headline, locale)}
                </h2>
                <p className={`text-base md:text-lg leading-relaxed max-w-2xl mx-auto ${isDark ? 'text-white/76' : 'opacity-80'}`}>
                  {t(section.body, locale)}
                </p>
                {(section.primaryCta || section.secondaryCta) && (
                  <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
                    {section.primaryCta && (
                      <button
                        type="button"
                        onClick={() => handleCtaClick(section.primaryCta!.targetRoute)}
                        style={
                          section.accentColor
                            ? { backgroundColor: section.accentColor, color: '#05090D' }
                            : undefined
                        }
                        className={`h-11 px-7 rounded-full text-sm font-semibold transition-colors ${
                          section.accentColor
                            ? ''
                            : isDark
                              ? 'bg-[var(--color-gold,#C89E46)] text-[#05090D]'
                              : 'bg-[var(--color-obsidian,#0C141C)] text-white'
                        }`}
                      >
                        {t(section.primaryCta.label, locale)}
                      </button>
                    )}
                    {section.secondaryCta && (
                      <button
                        type="button"
                        onClick={() => handleCtaClick(section.secondaryCta!.targetRoute)}
                        className="apple-link h-11 px-2 text-sm font-medium"
                      >
                        <span>{t(section.secondaryCta.label, locale)}</span>
                        <Chevron className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                )}
              </Reveal>
            </section>
          );
        }

        // Default: cta-banner
        return (
          <AmbientFilm
            key={section.id}
            src={section.image || ''}
            alt={section.imageAlt ? t(section.imageAlt, locale) : t(section.headline, locale)}
            tone="dark"
            loading="lazy"
            filmCaption={section.filmCaption ? t(section.filmCaption, locale) : undefined}
            className="min-h-[62vh] flex items-center"
            overlayClassName="bg-gradient-to-b from-[#05090D]/72 via-[#05090D]/40 to-[#05090D]/86"
          >
            <div className="max-w-[760px] mx-auto px-6 py-24 text-center">
              <p
                style={{ color: accent }}
                className="text-xs font-medium tracking-[0.18em] uppercase mb-4"
              >
                {t(section.eyebrow, locale)}
              </p>
              <h2 className="font-editorial text-[clamp(2.2rem,4.4vw,3.8rem)] leading-[1.08] text-white text-balance">
                {t(section.headline, locale)}
              </h2>
              <p className="mt-4 text-base text-white/75 leading-relaxed max-w-lg mx-auto">
                {t(section.body, locale)}
              </p>
              {(section.primaryCta || section.secondaryCta) && (
                <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                  {section.primaryCta && (
                    <button
                      type="button"
                      onClick={() => handleCtaClick(section.primaryCta!.targetRoute)}
                      style={{ backgroundColor: section.accentColor || 'var(--color-gold,#C89E46)' }}
                      className="h-12 px-8 rounded-full text-[#05090D] text-sm font-semibold hover:brightness-110 transition-all"
                    >
                      {t(section.primaryCta.label, locale)}
                    </button>
                  )}
                  {section.secondaryCta && (
                    <button
                      type="button"
                      onClick={() => handleCtaClick(section.secondaryCta!.targetRoute)}
                      className="h-12 px-7 rounded-full border border-white/25 text-white text-sm font-medium hover:bg-white/10 transition-colors"
                    >
                      {t(section.secondaryCta.label, locale)}
                    </button>
                  )}
                </div>
              )}
            </div>
          </AmbientFilm>
        );
      })}
    </div>
  );
}
