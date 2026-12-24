import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { CmsSection } from '../types/cms';
import { useApp } from '../context/AppContext';
import { parseRoutePath } from '../utils/router';
import { t } from '../utils/format';
import { AmbientFilm } from './AmbientFilm';
import { MediaCycle } from './MediaCycle';
import { Reveal } from './Reveal';
import { mediaListFrom } from '../utils/media';
import { clampNumber, frameStyle } from '../utils/imageFrame';

function isExternalUrl(target: string): boolean {
  return target.startsWith('https://') || target.startsWith('http://');
}

export function CmsSectionList({ sections }: { sections: CmsSection[] }) {
  const { locale, isRtl, navigate } = useApp();
  const Chevron = isRtl ? ChevronLeft : ChevronRight;

  const handleCtaClick = (targetRoute: string) => {
    const trimmed = targetRoute.trim();
    if (!trimmed) return;
    if (isExternalUrl(trimmed)) {
      window.open(trimmed, '_blank', 'noopener,noreferrer');
      return;
    }
    navigate(parseRoutePath(trimmed));
  };

  // Only the two CTA labels keep a coloured border; every other home button border stays transparent.
  const ctaBorder = (labelText: string) => {
    const clean = labelText.replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/\s+/g, ' ').trim();
    if (clean === 'اكتشف المزيد') return '#0C141C';
    if (clean === 'اشتر الآن') return '#E0AC3E';
    return 'transparent';
  };
  const ctaBorderStyle = (labelText: string) => {
    const clean = labelText.replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/\s+/g, ' ').trim();
    // Transparent glass button with a soft border and glow so these two buttons stay visible on any background.
    if (clean === 'تتبع طلبك' || clean === 'استكشف المنظومة') {
      return {
        backgroundColor: 'transparent',
        color: '#FFFFFF',
        borderColor: 'rgba(255,255,255,0.45)',
        borderWidth: 1,
        borderStyle: 'solid',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        boxShadow: '0 0 14px rgba(255,255,255,0.3), inset 0 0 6px rgba(255,255,255,0.14)',
      };
    }
    const borderColor = ctaBorder(labelText);
    return { borderColor, borderWidth: borderColor === 'transparent' ? 0 : 1 };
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
    <div className="bg-[var(--color-alabaster,#FFFFFF)] text-[var(--color-obsidian,#0C141C)]">
      {blocks.map((block, blockIdx) => {
        if (block.type === 'promo-grid') {
          return (
            <section key={`promo-grid-${blockIdx}`} className="bg-[var(--color-canvas,#FFFFFF)] p-3 md:p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                {block.items.map((item) => {
                  const isDark = item.tone === 'dark';
                  const isCustom = item.tone === 'custom';
                  // A lone promo card should use the full row; this also keeps hidden neighbors
                  // from leaving the visible card stranded in one half of the grid.
                  const isFullSpan = item.span === 'full' || block.items.length === 1 || item.id === 'home-promo-ecosystem';
                  const cardBg = isCustom && item.bgColor ? item.bgColor : undefined;
                  const cardText = isCustom && item.textColor ? item.textColor : undefined;
                  const accent = item.accentColor || (isDark ? 'var(--color-gold-light,#E3B657)' : 'var(--color-gold-ink,#A9761C)');

                  return (
                    <article
                      key={item.id}
                      data-cms-section={item.id}
                      style={{ backgroundColor: cardBg, color: cardText }}
                      className={`group relative overflow-hidden flex flex-col ${
                        isFullSpan
                          ? 'md:col-span-2 -mx-3 md:-mx-4 min-h-[420px] md:min-h-[480px] justify-end'
                          : 'min-h-[520px] md:min-h-[580px] justify-start'
                      } ${
                        !cardBg
                          ? isDark
                            ? 'bg-[var(--color-obsidian-deep,#05090D)] text-white'
                            : 'bg-[var(--color-sand,#F2F2F2)] text-[var(--color-obsidian,#0C141C)]'
                          : ''
                      }`}
                    >
                      {mediaListFrom(item.image, item.media).length > 0 && (
                        <MediaCycle
                          sources={mediaListFrom(item.image, item.media)}
                          alt={item.imageAlt ? t(item.imageAlt, locale) : t(item.headline, locale)}
                          loading="lazy"
                          scrimOpacity={0}
                          style={frameStyle({
                            focusX: item.imageFocusX,
                            focusY: item.imageFocusY,
                            zoom: item.imageZoom,
                          })}
                          className="transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                        />
                      )}
                      <div
                        aria-hidden="true"
                        style={
                          item.overlayOpacity !== undefined
                            ? { opacity: clampNumber(item.overlayOpacity, 0, 100) / 100 }
                            : undefined
                        }
                        className={`absolute inset-0 ${
                          isFullSpan
                            ? isDark
                              ? 'bg-gradient-to-t from-[#05090D]/90 via-[#05090D]/32 to-transparent'
                              : 'bg-gradient-to-t from-[#FFFFFF]/94 via-[#FFFFFF]/52 to-transparent'
                            : isDark
                              ? 'bg-gradient-to-b from-[#05090D]/90 via-[#05090D]/28 to-[#05090D]/45'
                              : 'bg-gradient-to-b from-[#FFFFFF]/94 via-[#FFFFFF]/52 to-transparent'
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
                                style={{ backgroundColor: '#0C141C', ...ctaBorderStyle(t(item.primaryCta.label, locale)), color: '#FFFFFF' }}
                                className="apple-link font-semibold"
                              >
                                <span>{t(item.primaryCta.label, locale)}</span>
                                <Chevron className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                              </button>
                            )}
                            {item.secondaryCta && (
                              <button
                                type="button"
                                onClick={() => handleCtaClick(item.secondaryCta!.targetRoute)}
                                style={{ backgroundColor: '#E0AC3E', ...ctaBorderStyle(t(item.secondaryCta.label, locale)), color: '#05090D' }}
                                className="apple-link font-medium"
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
          (isDark ? 'var(--color-gold-light,#E3B657)' : 'var(--color-gold-ink,#A9761C)');
        const sectionFrame = frameStyle(
          { focusX: section.imageFocusX, focusY: section.imageFocusY, zoom: section.imageZoom },
          section.layout === 'split-showcase' ? { x: 50, y: 100 } : undefined
        );
        const overlayOpacity =
          section.overlayOpacity !== undefined
            ? clampNumber(section.overlayOpacity, 0, 100) / 100
            : 1;

        if (section.layout === 'hero-dark') {
          return (
            <AmbientFilm
              key={section.id}
              sectionKey={section.id}
              src={section.image || ''}
              sources={section.media}
              alt={section.imageAlt ? t(section.imageAlt, locale) : t(section.headline, locale)}
              tone="dark"
              coverVideoMark={section.id === 'home-hero'}
              focusX={section.imageFocusX}
              focusY={section.imageFocusY}
              zoom={section.imageZoom}
              overlayOpacity={overlayOpacity}
              className="min-h-[100svh] flex items-center"
              overlayClassName="bg-gradient-to-b from-[#05090D]/62 via-[#05090D]/16 to-[#05090D]/86"
            >
              <div className="max-w-[920px] mx-auto px-6 pt-28 pb-24 text-center flex flex-col items-center justify-center min-h-[100svh]">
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
                        style={{ backgroundColor: '#0C141C', ...ctaBorderStyle(t(section.primaryCta.label, locale)) }}
                        className="h-11 px-7 rounded-full border text-white text-sm font-semibold hover:bg-[#1E2B38] transition-colors"
                      >
                        {t(section.primaryCta.label, locale)}
                      </button>
                    )}
                    {section.secondaryCta && (
                      <button
                        type="button"
                        onClick={() => handleCtaClick(section.secondaryCta!.targetRoute)}
                        style={{ ...ctaBorderStyle(t(section.secondaryCta.label, locale)) }}
                        className="h-11 px-7 rounded-full border bg-[#E0AC3E] text-[#05090D] text-sm font-medium hover:bg-[#E3B657] transition-colors"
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
          const isProductShowcase = section.id === 'home-qwatch-showcase';
          return (
            <section
              key={section.id}
              data-cms-section={section.id}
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
                      ? 'bg-[var(--color-sand,#F2F2F2)] text-[var(--color-obsidian,#0C141C)]'
                      : 'bg-[var(--color-alabaster,#FFFFFF)] text-[var(--color-obsidian,#0C141C)]'
              }`}
            >
              {/* Mobile: text on top with a clean white (or dark) background, image below */}
              <div className="lg:hidden">
                <Reveal
                  className={`w-full px-6 pt-14 pb-10 flex flex-col items-center text-center ${
                    isDark ? 'bg-[#0C141C] text-white' : 'bg-[#FFFFFF] text-[#0C141C]'
                  }`}
                >
                  {isProductShowcase ? (
                    <>
                      <h2
                        dir="auto"
                        style={{ color: isDark ? accent : section.accentColor || 'var(--color-gold-ink,#A9761C)' }}
                        className="font-editorial text-[clamp(2.4rem,9vw,3.4rem)] font-semibold leading-[1.08] text-balance"
                      >
                        {t(section.eyebrow, locale)}
                      </h2>
                      <p
                        className={`mt-3 text-xl font-medium leading-snug ${
                          isDark ? 'text-white/85' : 'text-[#39434A]'
                        }`}
                      >
                        {t(section.headline, locale)}
                      </p>
                    </>
                  ) : (
                    <>
                      <p
                        dir="ltr"
                        className={`text-xs font-semibold tracking-[0.2em] uppercase mb-3 ${
                          isDark ? 'text-[#E3B657]' : 'text-[#A9761C]'
                        }`}
                      >
                        {t(section.eyebrow, locale)}
                      </p>
                      <h2 className="font-editorial text-[clamp(2.1rem,8vw,3rem)] leading-[1.08] text-balance">
                        {t(section.headline, locale)}
                      </h2>
                    </>
                  )}
                  <p
                    className={`mt-4 max-w-md text-base leading-relaxed text-pretty ${
                      isDark ? 'text-white/80' : 'text-[#6E6A66]'
                    }`}
                  >
                    {t(section.body, locale)}
                  </p>
                  {(section.primaryCta || section.secondaryCta) && (
                    <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
                      {section.primaryCta && (
                        <button
                          type="button"
                          onClick={() => handleCtaClick(section.primaryCta!.targetRoute)}
                          style={{
                            backgroundColor: '#0C141C',
                            ...ctaBorderStyle(t(section.primaryCta.label, locale)),
                            color: '#FFFFFF',
                          }}
                          className="h-11 px-7 rounded-full border text-sm font-semibold transition-colors whitespace-nowrap hover:bg-[#1E2B38]"
                        >
                          {t(section.primaryCta.label, locale)}
                        </button>
                      )}
                      {section.secondaryCta && (
                        <button
                          type="button"
                          onClick={() => handleCtaClick(section.secondaryCta!.targetRoute)}
                          style={{
                            backgroundColor: '#E0AC3E',
                            ...ctaBorderStyle(t(section.secondaryCta.label, locale)),
                            color: '#05090D',
                          }}
                          className="apple-link h-11 px-2 text-sm font-semibold whitespace-nowrap"
                        >
                          <span>{t(section.secondaryCta.label, locale)}</span>
                          <Chevron className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  )}
                </Reveal>
                {mediaListFrom(section.image, section.media).length > 0 && (
                  <div
                    className={`relative w-full overflow-hidden ${
                      isDark ? 'bg-[#05090D]' : 'bg-[#FFFFFF]'
                    }`}
                  >
                    <div className="relative w-full aspect-[16/9]">
                      <MediaCycle
                        sources={mediaListFrom(section.image, section.media)}
                        alt={section.imageAlt ? t(section.imageAlt, locale) : t(section.headline, locale)}
                        loading="lazy"
                        fit="contain"
                        scrimOpacity={0}
                        objectPosition="object-center"
                        style={sectionFrame}
                      />
                      <div
                        aria-hidden="true"
                        style={{ opacity: overlayOpacity }}
                        className="absolute inset-0 z-[2] pointer-events-none bg-[#05090D]/20"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Desktop: text beside the image */}
              <div className="hidden lg:grid w-full grid-cols-1 lg:grid-cols-12 items-stretch lg:min-h-[600px]">
                <Reveal
                  className={`lg:col-span-5 px-6 sm:px-12 md:px-16 lg:px-14 xl:px-20 2xl:px-24 py-14 lg:py-20 flex flex-col justify-center items-start text-start ${
                    reverse ? 'lg:order-2' : ''
                  }`}
                >
                  {isProductShowcase ? (
                    <>
                      <h2 dir="auto" style={{ color: accent }} className={`self-stretch font-editorial text-[clamp(2.2rem,3.7vw,4rem)] font-semibold leading-[1.05] text-balance ${isRtl ? 'text-right' : 'text-left'}`}>
                        {t(section.eyebrow, locale)}
                      </h2>
                      <p className={`mt-3 text-[clamp(1.35rem,2.2vw,2rem)] font-medium leading-snug ${isDark ? 'text-white/85' : 'text-[#39434A]'}`}>
                        {t(section.headline, locale)}
                      </p>
                    </>
                  ) : (
                    <>
                      <p
                        dir="ltr"
                        style={{ color: accent }}
                        className="text-xs md:text-[13px] xl:text-sm font-semibold tracking-[0.2em] uppercase mb-4"
                      >
                        {t(section.eyebrow, locale)}
                      </p>
                      <h2 className="font-editorial text-[clamp(2.6rem,4.4vw,5rem)] leading-[1.05] text-balance">
                        {t(section.headline, locale)}
                      </h2>
                    </>
                  )}
                  <p
                    className={`mt-5 max-w-xl text-[15px] md:text-base xl:text-lg leading-relaxed text-pretty ${
                      isDark ? 'text-white/75' : 'opacity-80'
                    }`}
                  >
                    {t(section.body, locale)}
                  </p>
                  {(section.primaryCta || section.secondaryCta) && (
                    <div className="mt-9 flex flex-wrap items-center gap-5">
                      {section.primaryCta && (
                        <button
                          type="button"
                          onClick={() => handleCtaClick(section.primaryCta!.targetRoute)}
                          style={{ ...ctaBorderStyle(t(section.primaryCta.label, locale)) }}
                          className="h-11 px-7 rounded-full border bg-[#0C141C] text-white text-sm font-semibold transition-colors whitespace-nowrap hover:bg-[#1E2B38]"
                        >
                          {t(section.primaryCta.label, locale)}
                        </button>
                      )}
                      {section.secondaryCta && (
                        <button
                          type="button"
                          onClick={() => handleCtaClick(section.secondaryCta!.targetRoute)}
                          style={{ backgroundColor: '#E0AC3E', ...ctaBorderStyle(t(section.secondaryCta.label, locale)), color: '#05090D' }}
                          className="apple-link h-11 px-2 text-sm font-semibold whitespace-nowrap"
                        >
                          <span>{t(section.secondaryCta.label, locale)}</span>
                          <Chevron className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  )}
                </Reveal>

                <div
                  className={`lg:col-span-7 relative min-h-[300px] sm:min-h-[400px] lg:min-h-full overflow-hidden ${
                    isDark ? 'bg-[#05090D]' : 'bg-[#FFFFFF]'
                  } ${reverse ? 'lg:order-1' : ''}`}
                >
                  {mediaListFrom(section.image, section.media).length > 0 && (
                    <MediaCycle
                      sources={mediaListFrom(section.image, section.media)}
                      alt={section.imageAlt ? t(section.imageAlt, locale) : t(section.headline, locale)}
                      loading="lazy"
                      fit="contain"
                      scrimOpacity={0}
                      objectPosition="object-bottom"
                      style={sectionFrame}
                    />
                  )}
                  {mediaListFrom(section.image, section.media).length > 0 && (
                    <div
                      aria-hidden="true"
                      style={{ opacity: overlayOpacity }}
                      className="absolute inset-0 z-[2] pointer-events-none bg-[#05090D]/20"
                    />
                  )}
                </div>
              </div>
            </section>
          );
        }

        if (section.layout === 'ambient-band') {
          const isRingShowcase = section.id === 'home-zikr-macro';
          return (
            <AmbientFilm
              key={section.id}
              sectionKey={section.id}
              src={section.image || ''}
              sources={section.media}
              alt={section.imageAlt ? t(section.imageAlt, locale) : t(section.headline, locale)}
              tone={isDark ? 'dark' : 'light'}
              coverVideoMark={isRingShowcase}
              focusX={section.imageFocusX}
              focusY={section.imageFocusY}
              zoom={section.imageZoom}
              overlayOpacity={overlayOpacity}
              loading="lazy"
              className={isRingShowcase ? 'min-h-[100dvh] flex items-center' : 'min-h-[76vh] md:min-h-[84vh] flex items-center border-t-4 border-white'}
              overlayClassName={
                isDark
                  ? 'bg-gradient-to-b from-[#05090D]/78 via-[#05090D]/28 to-[#05090D]/82'
                  : 'bg-gradient-to-b from-[#FFFFFF]/82 via-[#FFFFFF]/42 to-[#FFFFFF]/86'
              }
            >
              <div className={`max-w-[920px] mx-auto px-6 py-24 text-center flex flex-col items-center justify-center ${isRingShowcase ? 'min-h-[100dvh]' : 'min-h-[76vh] md:min-h-[84vh]'}`}>
                {isRingShowcase ? (
                  <>
                    <h2 dir="auto" style={{ color: accent }} className="font-editorial text-[clamp(2.4rem,9vw,3.4rem)] lg:text-[clamp(2.2rem,3.7vw,4rem)] font-semibold leading-[1.05] text-balance">
                      {t(section.eyebrow, locale)}
                    </h2>
                    <p className={`mt-3 text-xl lg:text-[clamp(1.35rem,2.2vw,2rem)] font-medium leading-snug ${isDark ? 'text-white/85' : 'text-[#39434A]'}`}>
                      {t(section.headline, locale)}
                    </p>
                  </>
                ) : (
                  <>
                    <p dir="ltr" style={{ color: accent }} className="text-xs md:text-[13px] font-medium tracking-[0.2em] uppercase mb-3">
                      {t(section.eyebrow, locale)}
                    </p>
                    <h2 className={`font-editorial text-[clamp(2.6rem,5.6vw,5.2rem)] leading-[1.05] text-balance ${isDark ? 'text-white' : 'text-[var(--color-obsidian,#0C141C)]'}`}>
                      {t(section.headline, locale)}
                    </h2>
                  </>
                )}
                <p
                  className={`mt-5 max-w-xl text-[15px] md:text-[17px] leading-relaxed ${
                    isDark ? 'text-white/76' : 'text-[#6E6A66]'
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
                        style={{ ...ctaBorderStyle(t(section.primaryCta.label, locale)) }}
                        className="h-11 px-7 rounded-full border bg-[#0C141C] text-white text-sm font-semibold transition-colors hover:bg-[#1E2B38]"
                      >
                        {t(section.primaryCta.label, locale)}
                      </button>
                    )}
                    {section.secondaryCta && (
                      <button
                        type="button"
                        onClick={() => handleCtaClick(section.secondaryCta!.targetRoute)}
                        style={{ backgroundColor: '#E0AC3E', ...ctaBorderStyle(t(section.secondaryCta.label, locale)), color: '#05090D' }}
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
              data-cms-section={section.id}
              style={{
                backgroundColor: isCustom && section.bgColor ? section.bgColor : undefined,
                color: isCustom && section.textColor ? section.textColor : undefined,
              }}
              className={`min-h-[100svh] flex items-center py-20 md:py-28 border-t border-[#0C141C]/[0.06] ${
                isCustom && section.bgColor
                  ? ''
                  : isDark
                    ? 'bg-[var(--color-obsidian,#0C141C)] text-white'
                    : section.tone === 'sand'
                      ? 'bg-[var(--color-sand,#F2F2F2)] text-[var(--color-obsidian,#0C141C)]'
                      : 'bg-[var(--color-alabaster,#FFFFFF)] text-[var(--color-obsidian,#0C141C)]'
              }`}
            >
              <Reveal className="w-full max-w-[820px] mx-auto px-6 text-center space-y-5">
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
                        style={{ backgroundColor: '#0C141C', color: '#FFFFFF', ...ctaBorderStyle(t(section.primaryCta.label, locale)) }}
                        className="h-11 px-7 rounded-full border text-sm font-semibold transition-colors hover:brightness-110"
                      >
                        {t(section.primaryCta.label, locale)}
                      </button>
                    )}
                    {section.secondaryCta && (
                      <button
                        type="button"
                        onClick={() => handleCtaClick(section.secondaryCta!.targetRoute)}
                        style={{ backgroundColor: '#E0AC3E', ...ctaBorderStyle(t(section.secondaryCta.label, locale)), color: '#05090D' }}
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
            sectionKey={section.id}
            src={section.image || ''}
            sources={section.media}
            alt={section.imageAlt ? t(section.imageAlt, locale) : t(section.headline, locale)}
            tone="dark"
            focusX={section.imageFocusX}
            focusY={section.imageFocusY}
            zoom={section.imageZoom}
            overlayOpacity={overlayOpacity}
            loading="lazy"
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
                      style={{ backgroundColor: '#0C141C', ...ctaBorderStyle(t(section.primaryCta.label, locale)) }}
                      className="h-11 px-7 rounded-full border text-white text-sm font-semibold hover:bg-[#1E2B38] transition-colors"
                    >
                      {t(section.primaryCta.label, locale)}
                    </button>
                  )}
                  {section.secondaryCta && (
                    <button
                      type="button"
                      onClick={() => handleCtaClick(section.secondaryCta!.targetRoute)}
                      style={{ ...ctaBorderStyle(t(section.secondaryCta.label, locale)) }}
                      className="h-11 px-7 rounded-full border bg-[#E0AC3E] text-[#05090D] text-sm font-medium hover:bg-[#E3B657] transition-colors"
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
