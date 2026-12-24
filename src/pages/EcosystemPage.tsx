import { useEffect, useRef, useState } from 'react';
import { BookOpen, Clock, Compass } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useCms } from '../context/CmsContext';
import { CONCEPT_MEDIA } from '../data/products';
import { t } from '../utils/format';
import { isVideoUrl, mediaListFrom } from '../utils/media';

const TAB_ICONS = [Clock, Compass, BookOpen];
const IMAGE_TAB_MS = 6000;

export function EcosystemPage() {
  const { locale, ui } = useApp();
  const { getSectionsForPage } = useCms();
  // Hero is the first ecosystem section; every other visible section is one feature tab.
  const sections = getSectionsForPage('ecosystem');
  const heroSection = sections.find((s) => s.id === 'ecosystem-hero') ?? sections[0];
  const tabSections = sections.filter((s) => s.id !== heroSection?.id);
  const tabIds = tabSections.map((s) => s.id).join('|');

  const heroEyebrow = heroSection?.eyebrow ?? ui.ecosystemPage.eyebrow;
  const heroHeadline = heroSection?.headline ?? ui.ecosystemPage.heroTitle;
  const heroBody = heroSection?.body ?? ui.ecosystemPage.heroSubtitle;
  const heroImage = heroSection?.image || CONCEPT_MEDIA.ecosystemWaves;
  const heroMedia = mediaListFrom(heroImage, heroSection?.media)[0] ?? heroImage;

  const [activeTabId, setActiveTabId] = useState<string>(tabSections[0]?.id ?? '');
  const [autoAdvance, setAutoAdvance] = useState(true);
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});

  // Keep the active tab valid when the admin sections change.
  useEffect(() => {
    if (tabSections.length === 0) return;
    if (!tabSections.some((s) => s.id === activeTabId)) {
      setActiveTabId(tabSections[0].id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabIds, activeTabId]);

  const goNextTab = () => {
    const currentIndex = tabSections.findIndex((s) => s.id === activeTabId);
    const nextTab = tabSections[(currentIndex + 1) % tabSections.length];
    if (nextTab) setActiveTabId(nextTab.id);
  };

  const handleTabClick = (id: string) => {
    // A manual choice keeps that tab open so the visitor can watch it.
    setAutoAdvance(false);
    setActiveTabId(id);
  };

  // All clips stay loaded; only the active one plays, and it starts from the top.
  useEffect(() => {
    tabSections.forEach((sec) => {
      const el = videoRefs.current[sec.id];
      if (!el) return;
      if (sec.id === activeTabId) {
        el.currentTime = 0;
        void el.play().catch(() => {
          // Autoplay can be blocked; the poster stays visible.
        });
      } else {
        el.pause();
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTabId, tabIds]);

  // Image tabs advance after a few seconds, like the storefront media cycle.
  useEffect(() => {
    if (!autoAdvance || tabSections.length < 2) return;
    const active = tabSections.find((s) => s.id === activeTabId);
    if (!active) return;
    const first = mediaListFrom(active.image, active.media)[0] ?? '';
    if (isVideoUrl(first)) return;
    const timer = window.setTimeout(goNextTab, IMAGE_TAB_MS);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoAdvance, activeTabId, tabIds]);

  return (
    <div className="bg-[#FFFFFF] text-[#0C141C]">
      {/* Act 1: Clean alabaster headline above sunlit orbital brass film */}
      <section className="bg-[#FFFFFF] pt-28 pb-10 md:pt-32 md:pb-12 px-6 text-center">
        <div className="max-w-[820px] mx-auto">
          <p className="text-xs md:text-sm font-semibold tracking-[0.2em] uppercase text-[#A9761C] mb-4">
            {t(heroEyebrow, locale)}
          </p>
          <h1 className="font-editorial text-[clamp(2.6rem,5.5vw,4.8rem)] leading-[1.06] text-[#0C141C] text-balance">
            {t(heroHeadline, locale)}
          </h1>
          <p className="mt-5 max-w-xl mx-auto text-base md:text-lg text-[#6E6A66] leading-relaxed">
            {t(heroBody, locale)}
          </p>
        </div>
      </section>

      <div className="relative w-full bg-white">
        {isVideoUrl(heroMedia) ? (
          <video
            src={heroMedia}
            controls
            playsInline
            preload="metadata"
            aria-label={t(heroHeadline, locale)}
            className="block w-full max-h-[75vh] object-contain"
          />
        ) : (
          <img
            src={heroMedia}
            alt={heroSection?.imageAlt ? t(heroSection.imageAlt, locale) : t(heroHeadline, locale)}
            className="block w-full h-auto max-h-[75vh] object-contain"
          />
        )}
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none bg-[#05090D]/[0.18]" />
      </div>

      {/* Act 2: Interactive feature showcase built from the ecosystem sections */}
      {tabSections.length > 0 && (
        <section className="bg-white border-t border-[#0C141C]/[0.07] pt-12 md:pt-16">
          <div className="max-w-[1100px] mx-auto px-6 md:px-8">
            <div
              role="tablist"
              aria-label={ui.ecosystemPage.tabsLabel}
              className="flex flex-wrap items-center justify-center gap-2 border-b border-[#0C141C]/[0.08] pb-4 mb-8"
            >
              {tabSections.map((sec) => {
                const selected = sec.id === activeTabId;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => handleTabClick(sec.id)}
                    className={`h-10 px-6 rounded-full text-sm font-medium transition-colors duration-300 whitespace-nowrap ${
                      selected
                        ? 'bg-[#0C141C] text-white'
                        : 'text-[#6E6A66] hover:bg-[#F2F2F2] hover:text-[#0C141C]'
                    }`}
                  >
                    {t(sec.navLabel ?? sec.headline, locale)}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Text panels are stacked; switching cross-fades without layout jumps */}
              <div className="lg:col-span-6 grid">
                {tabSections.map((sec, idx) => {
                  const selected = sec.id === activeTabId;
                  const Icon = TAB_ICONS[idx % TAB_ICONS.length] ?? Clock;
                  return (
                    <div
                      key={sec.id}
                      aria-hidden={!selected}
                      className={`[grid-area:1/1] self-center space-y-5 transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        selected
                          ? 'opacity-100 translate-y-0'
                          : 'opacity-0 translate-y-3 pointer-events-none'
                      }`}
                    >
                      <div className="w-12 h-12 rounded-full bg-[#F2F2F2] border border-[#E0AC3E]/30 flex items-center justify-center text-[#A9761C]">
                        <Icon className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
                      </div>
                      <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#A9761C]">
                        {t(sec.eyebrow, locale)}
                      </p>
                      <h2 className="font-editorial text-[clamp(2rem,3.8vw,3rem)] leading-[1.1] text-[#0C141C]">
                        {t(sec.headline, locale)}
                      </h2>
                      <p className="text-base text-[#6E6A66] leading-relaxed max-w-lg">
                        {t(sec.body, locale)}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* All media stay mounted and cross-fade so nothing reloads or cuts */}
              <div className="lg:col-span-6 grid place-items-center relative">
                {tabSections.map((sec) => {
                  const src = mediaListFrom(sec.image, sec.media)[0] ?? '';
                  if (!src) return null;
                  const selected = sec.id === activeTabId;
                  const mediaCls = `[grid-area:1/1] w-full max-w-[290px] md:max-w-[340px] h-auto object-contain transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    selected ? 'opacity-100 scale-100 z-10' : 'opacity-0 scale-[0.98] z-0 pointer-events-none'
                  }`;
                  const radius = { borderRadius: '21% 21% 0 0 / 20% 20% 0 0' };

                  if (isVideoUrl(src)) {
                    return (
                      <video
                        key={sec.id}
                        ref={(el) => {
                          videoRefs.current[sec.id] = el;
                        }}
                        src={src}
                        muted
                        playsInline
                        preload="auto"
                        onEnded={() => {
                          if (autoAdvance && sec.id === activeTabId) goNextTab();
                        }}
                        aria-hidden={!selected}
                        aria-label={t(sec.headline, locale)}
                        className={mediaCls}
                        style={radius}
                      />
                    );
                  }

                  return (
                    <img
                      key={sec.id}
                      src={src}
                      alt={t(sec.headline, locale)}
                      loading="lazy"
                      aria-hidden={!selected}
                      className={mediaCls}
                      style={radius}
                    />
                  );
                })}
                <div aria-hidden="true" className="absolute inset-0 z-20 pointer-events-none bg-[#05090D]/[0.18]" />
              </div>
            </div>
          </div>
          {/* Hairline sits at the bottom edge of the feature video, not below the section padding */}
          <div aria-hidden="true" className="border-b border-[#0C141C]/[0.07]" />
        </section>
      )}
    </div>
  );
}
