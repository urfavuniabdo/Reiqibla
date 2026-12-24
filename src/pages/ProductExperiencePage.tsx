import { useEffect, useMemo, useState } from 'react';
import {
  BatteryCharging,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Layers,
  Monitor,
  Package,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import type { Product, SpecCategoryGroup } from '../types/store';
import { useApp } from '../context/AppContext';
import { useCms } from '../context/CmsContext';
import { CONCEPT_MEDIA } from '../data/products';
import { PRODUCT_STORIES, type ProductStoryConfig } from '../data/productStories';
import { formatCurrency, t } from '../utils/format';
import { AmbientFilm } from '../components/AmbientFilm';
import { MediaCycle } from '../components/MediaCycle';
import { ProductSubNav, type SubNavItem } from '../components/ProductSubNav';
import { GroupedSpecsSection } from '../components/GroupedSpecsSection';
import { ColorReelStage } from '../components/ColorReelStage';
import { COLOR_REELS } from '../config/colorReels';
import { Reveal } from '../components/Reveal';

interface ProductExperiencePageProps {
  slug: string;
}

function buildDynamicStory(product: Product): ProductStoryConfig {
  const firstVariant = product.variants[0];
  const heroImage = product.gallery[0]?.src || firstVariant?.image || CONCEPT_MEDIA.heroMonolith;
  const heroSources = product.gallery.map((g) => g.src).filter(Boolean);
  return {
    heroTone: product.category === 'qwatch' ? 'light' : 'dark',
    heroImage,
    heroSources: heroSources.length > 0 ? heroSources : undefined,
    heroCaption: product.tagline,
    eyebrow: { ar: product.code || product.name.en, en: product.code || product.name.en },
    headline: product.tagline,
    subtitle: product.editorialIntro,
    highlightIcons: [Monitor, BatteryCharging, Compass, Sparkles],
    chapters: product.featureStories.map((fs, idx) => ({
      id: fs.id || `chapter-${idx}`,
      layout: fs.tone === 'light' ? 'split-light' : 'split-dark',
      kicker: fs.kicker,
      title: fs.title,
      body: fs.description,
      image: fs.image || heroImage,
      alt: fs.title,
      reverse: idx % 2 === 1,
    })),
    showInTheBoxStill: product.inTheBox.length > 0,
    closingTitle: product.tagline,
    closingBody: product.shortDescription,
  };
}

export function ProductExperiencePage({ slug }: ProductExperiencePageProps) {
  const { locale, isRtl, ui, navigate } = useApp();
  const { getProductById, getProductBySlug } = useCms();
  const product = getProductBySlug(slug);
  const Chevron = isRtl ? ChevronLeft : ChevronRight;

  const [selectedFinishIdx, setSelectedFinishIdx] = useState(0);
  const [activeSectionId, setActiveSectionId] = useState('overview');

  useEffect(() => {
    setSelectedFinishIdx(0);
    setActiveSectionId('overview');
  }, [slug]);

  const story = useMemo(() => {
    if (!product) return undefined;
    const base = PRODUCT_STORIES[product.slug] ?? buildDynamicStory(product);
    const gallery = product.gallery.map((item) => item.src).filter(Boolean);
    return {
      ...base,
      eyebrow: product.name,
      headline: product.tagline,
      subtitle: product.shortDescription,
      heroImage: gallery[0] || base.heroImage,
      heroSources: gallery.length ? gallery : base.heroSources,
      chapters: product.experienceChapters ?? base.chapters,
      closingTitle: product.experienceClosingTitle ?? base.closingTitle,
      closingBody: product.experienceClosingBody ?? base.closingBody,
    };
  }, [product]);

  const colorReel = product ? COLOR_REELS[product.slug] : undefined;
  // Colour buttons follow the reel order when one is set (watch: grey, black, pink).
  const variants = useMemo(() => {
    const list = product?.variants ?? [];
    const order = colorReel?.order;
    if (!order || order.length === 0) return list;
    const rank = new Map(order.map((id, i) => [id, i]));
    return [...list].sort(
      (a, b) => (rank.get(a.id) ?? order.length) - (rank.get(b.id) ?? order.length)
    );
  }, [product?.variants, colorReel]);

  // Still colours in the reel use the variant image from the CMS when the admin sets one.
  const colorReelWithStills = useMemo(() => {
    if (!colorReel?.stills) return colorReel;
    const stills: Record<string, string> = {};
    for (const id of Object.keys(colorReel.stills)) {
      const variant = product?.variants.find((v) => v.id === id);
      stills[id] = variant?.image?.trim() || colorReel.stills[id];
    }
    return { ...colorReel, stills };
  }, [colorReel, product?.variants]);

  const subNavItems = useMemo<SubNavItem[]>(() => {
    if (!product || !story) return [];
    const items: SubNavItem[] = [
      { id: 'overview', label: ui.productExp.overview },
      { id: 'highlights', label: ui.productExp.highlights },
    ];
    if (story.chapters.length > 0) {
      items.push({ id: story.chapters[0].id, label: ui.productExp.design });
    }
    if (product.variants.length > 1) {
      items.push({ id: 'finishes', label: ui.productExp.finish });
    }
    if (story.showInTheBoxStill) {
      items.push({ id: 'in-the-box', label: ui.productExp.inTheBox });
    }
    items.push({ id: 'specs', label: ui.productExp.specs });
    return items;
  }, [product, story, ui.productExp]);

  // Track active section smoothly across ALL chapters as the visitor scrolls
  useEffect(() => {
    if (!story || subNavItems.length === 0) return;
    const chapterIds = new Set(story.chapters.map((c) => c.id));
    const firstChapterId = story.chapters[0]?.id;
    const observedIds = Array.from(
      new Set([...subNavItems.map((i) => i.id), ...story.chapters.map((c) => c.id)])
    );

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        const topId = visible[0]?.target.id;
        if (!topId) return;
        if (chapterIds.has(topId) && firstChapterId) {
          setActiveSectionId(firstChapterId);
        } else {
          setActiveSectionId(topId);
        }
      },
      { rootMargin: '-120px 0px -45% 0px', threshold: [0.1, 0.35, 0.6] }
    );

    observedIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [story, subNavItems]);

  if (!product || !story) {
    return (
      <div className="max-w-[760px] mx-auto px-6 pt-36 pb-24 text-center">
        <h1 className="font-editorial text-4xl text-[#0C141C]">{ui.shop.emptyTitle}</h1>
        <button
          type="button"
          onClick={() => navigate({ name: 'shop', category: 'all' })}
          className="mt-8 h-11 px-7 rounded-full bg-[#0C141C] text-white text-sm font-medium"
        >
          {ui.pdp.backToShop}
        </button>
      </div>
    );
  }

  const activeVariant = variants[selectedFinishIdx] ?? variants[0] ?? product.variants[0];
  const canBuy = variants.some((v) => v.availability !== 'coming-soon');
  const isDarkHero = story.heroTone === 'dark';

  const specGroups: SpecCategoryGroup[] =
    product.specGroups && product.specGroups.length > 0
      ? product.specGroups
      : [
          {
            id: 'general',
            icon: 'layers',
            title: { ar: 'المواصفات', en: 'Specifications' },
            items: product.specs,
          },
        ];

  const relatedProducts: Product[] = product.relatedProductIds
    .map((id) => getProductById(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const priceSummary = `${ui.shop.from} ${formatCurrency(product.variants[0].priceEgp, locale)}`;

  return (
    <>
      <div
        className={`animate-page-enter ${
          isDarkHero ? 'bg-[#05090D] text-white' : 'bg-[#FFFFFF] text-[#0C141C]'
        }`}
      >

      {/* ACT 1 — Full-Screen Cinematic Opening Hero */}
      <section id="overview" className="scroll-mt-subnav">
        {isDarkHero ? (
          <AmbientFilm
            src={story.heroImage}
            sources={story.heroSources}
            alt={t(product.name, locale)}
            tone="dark"
            className="min-h-[82vh] md:min-h-[88vh] flex items-center"
            overlayClassName="bg-gradient-to-b from-[#05090D]/76 via-[#05090D]/42 to-[#05090D]/92"
          >
            <div className="max-w-[920px] mx-auto px-6 py-24 text-center flex flex-col items-center justify-center min-h-[82vh] md:min-h-[88vh]">
              <p
                dir="ltr"
                className="text-xs md:text-[13px] font-semibold tracking-[0.22em] uppercase text-[#E3B657] mb-4"
              >
                {t(story.eyebrow, locale)}
              </p>
              <h1 className="font-editorial text-[clamp(2.8rem,6.4vw,5.4rem)] leading-[1.04] text-white text-balance">
                {t(story.headline, locale)}
              </h1>
              <p className="mt-5 max-w-xl text-base md:text-lg text-white/78 leading-relaxed">
                {t(story.subtitle, locale)}
              </p>
              <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => navigate({ name: 'buy', slug: product.slug })}
                  className="h-11 px-7 rounded-full border border-transparent bg-[#E0AC3E] text-[#05090D] text-sm font-semibold hover:bg-[#E3B657] transition-colors"
                >
                  {canBuy ? ui.actions.buy : ui.pdp.viewDetails}
                </button>
                <span className="text-sm font-medium text-white/78 tabular-nums">
                  {canBuy ? priceSummary : ui.shop.comingSoon}
                </span>
              </div>
              {!canBuy && (
                <p className="mt-5 max-w-md text-xs text-white/60 leading-relaxed">
                  {ui.productExp.comingSoonNote}
                </p>
              )}
            </div>
          </AmbientFilm>
        ) : (
          <div className="bg-[#FFFFFF] text-[#0C141C]">
            <div className="max-w-[900px] mx-auto px-6 pt-[96px] pb-8 md:pt-[116px] md:pb-10 text-center">
              <p
                dir="ltr"
                className="text-xs md:text-[13px] font-semibold tracking-[0.22em] uppercase text-[#A9761C] mb-3"
              >
                {t(story.eyebrow, locale)}
              </p>
              <h1 className="font-editorial text-[clamp(2.4rem,5.4vw,4.4rem)] leading-[1.04] text-[#0C141C] text-balance">
                {t(story.headline, locale)}
              </h1>
              <p className="mt-3.5 max-w-xl mx-auto text-[15px] md:text-[17px] text-[#6E6A66] leading-relaxed">
                {t(story.subtitle, locale)}
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => navigate({ name: 'buy', slug: product.slug })}
                  className="h-11 px-7 rounded-full border border-transparent bg-[#0C141C] text-white text-sm font-semibold hover:bg-[#1E2B38] transition-colors"
                >
                  {canBuy ? ui.actions.buy : ui.pdp.viewDetails}
                </button>
                <span className="text-sm font-medium text-[#6E6A66] tabular-nums">
                  {canBuy ? priceSummary : ui.shop.comingSoon}
                </span>
              </div>
              {!canBuy && (
                <p className="mt-3.5 max-w-md mx-auto text-xs text-[#6E6A66] leading-relaxed">
                  {ui.productExp.comingSoonNote}
                </p>
              )}
            </div>

            <div className="max-w-[1320px] mx-auto px-0 md:px-6 pb-8">
              <div className="md:rounded-[28px] overflow-hidden">
                <AmbientFilm
                  src={story.heroImage}
                  sources={story.heroSources}
                  alt={t(product.name, locale)}
                  tone="light"
                  objectPosition={story.heroObjectPosition ?? 'object-center'}
                  className="aspect-[16/9] md:aspect-[16/7.2] md:max-h-[54vh]"
                  overlayClassName="bg-gradient-to-b from-[#FFFFFF]/16 via-transparent to-[#05090D]/26"
                />
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ACT 2 — Apple-Style "Get the Highlights" Architectural Strip */}
      <section
        id="highlights"
        className={`scroll-mt-subnav py-20 md:py-28 ${
          isDarkHero
            ? 'bg-[#0C141C] text-white border-t border-white/[0.06]'
            : 'bg-white text-[#0C141C] border-y border-[#0C141C]/[0.07]'
        }`}
      >
        <div className="max-w-[1160px] mx-auto px-6 md:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <h2 className="font-editorial text-[clamp(2rem,4vw,3.2rem)] leading-[1.08]">
              {ui.productExp.getHighlights}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 highlights-snap">
            {product.highlights.map((item, idx) => {
              const Icon = story.highlightIcons[idx] ?? Sparkles;
              return (
                <Reveal
                  key={item.label.en}
                  className={`rounded-[24px] p-7 md:p-8 flex flex-col justify-between min-h-[210px] ${
                    isDarkHero
                      ? 'bg-[#141F2B]/70 border border-white/[0.08]'
                      : 'bg-[#FFFFFF] border border-[#0C141C]/[0.07]'
                  }`}
                >
                  <Icon
                    className={`w-6 h-6 ${isDarkHero ? 'text-[#E3B657]' : 'text-[#A9761C]'}`}
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <div className="mt-10">
                    <p
                      className={`text-xs font-medium mb-2 ${
                        isDarkHero ? 'text-white/60' : 'text-[#6E6A66]'
                      }`}
                    >
                      {t(item.label, locale)}
                    </p>
                    <p className="text-[22px] font-semibold leading-snug tracking-tight tabular-nums">
                      {t(item.value, locale)}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ACT 3 — Alternating Art-Directed Storytelling Chapters (Zero Repeated Images!) */}
      {story.chapters.map((chapter) => {
        if (chapter.layout === 'full-dark') {
          return (
            <section
              key={chapter.id}
              id={chapter.id}
              className="scroll-mt-subnav relative min-h-[72vh] md:min-h-[82vh] bg-[#05090D] text-white flex items-end overflow-hidden"
            >
              <MediaCycle sources={[chapter.image]} alt={t(chapter.alt, locale)} loading="lazy" />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#05090D]/92 via-[#05090D]/32 to-[#05090D]/28"
              />
              <div className="relative z-10 max-w-[1160px] mx-auto w-full px-6 md:px-8 pb-16 pt-28 md:pb-24">
                <Reveal className="max-w-2xl">
                  <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#E3B657] mb-3">
                    {t(chapter.kicker, locale)}
                  </p>
                  <h2 className="font-editorial text-[clamp(2.2rem,4.8vw,4rem)] leading-[1.06] text-white text-balance">
                    {t(chapter.title, locale)}
                  </h2>
                  <p className="mt-5 text-base md:text-lg text-white/80 leading-relaxed max-w-xl">
                    {t(chapter.body, locale)}
                  </p>
                </Reveal>
              </div>
            </section>
          );
        }

        if (chapter.layout === 'centered-dark') {
          return (
            <section
              key={chapter.id}
              id={chapter.id}
              className="scroll-mt-subnav bg-[#0C141C] text-white py-24 md:py-32 border-t border-white/[0.06]"
            >
              <div className="max-w-[1120px] mx-auto px-6 md:px-8">
                <Reveal className="max-w-2xl mx-auto text-center mb-12 md:mb-16">
                  <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#E3B657] mb-3">
                    {t(chapter.kicker, locale)}
                  </p>
                  <h2 className="font-editorial text-[clamp(2.2rem,4.6vw,3.8rem)] leading-[1.08] text-white text-balance">
                    {t(chapter.title, locale)}
                  </h2>
                  <p className="mt-5 text-base md:text-lg text-white/74 leading-relaxed">
                    {t(chapter.body, locale)}
                  </p>
                </Reveal>
                <div className="relative aspect-[16/9] w-full rounded-[28px] overflow-hidden border border-white/[0.08]">
                  <MediaCycle sources={[chapter.image]} alt={t(chapter.alt, locale)} loading="lazy" />
                </div>
              </div>
            </section>
          );
        }

        if (chapter.layout === 'ambient-dark' || chapter.layout === 'ambient-light') {
          const isAmbDark = chapter.layout === 'ambient-dark';
          return (
            <section key={chapter.id} id={chapter.id} className="scroll-mt-subnav">
              <AmbientFilm
                src={chapter.image}
                alt={t(chapter.alt, locale)}
                tone={isAmbDark ? 'dark' : 'light'}
                loading="lazy"
                className="min-h-[68vh] md:min-h-[76vh] flex items-center"
                overlayClassName={
                  isAmbDark
                    ? 'bg-gradient-to-b from-[#05090D]/76 via-[#05090D]/38 to-[#05090D]/84'
                    : 'bg-gradient-to-b from-[#FFFFFF]/90 via-[#FFFFFF]/58 to-[#FFFFFF]/88'
                }
              >
                <div className="max-w-[820px] mx-auto px-6 py-24 text-center flex flex-col items-center justify-center min-h-[68vh] md:min-h-[76vh]">
                  <p
                    className={`text-xs font-semibold tracking-[0.2em] uppercase mb-3 ${
                      isAmbDark ? 'text-[#E3B657]' : 'text-[#A9761C]'
                    }`}
                  >
                    {t(chapter.kicker, locale)}
                  </p>
                  <h2
                    className={`font-editorial text-[clamp(2.2rem,4.6vw,3.9rem)] leading-[1.08] text-balance ${
                      isAmbDark ? 'text-white' : 'text-[#0C141C]'
                    }`}
                  >
                    {t(chapter.title, locale)}
                  </h2>
                  <p
                    className={`mt-5 max-w-xl text-base md:text-lg leading-relaxed ${
                      isAmbDark ? 'text-white/78' : 'text-[#6E6A66]'
                    }`}
                  >
                    {t(chapter.body, locale)}
                  </p>
                </div>
              </AmbientFilm>
            </section>
          );
        }

        const isSplitDark = chapter.layout === 'split-dark';
        return (
          <section
            key={chapter.id}
            id={chapter.id}
            className={`scroll-mt-subnav py-24 md:py-32 ${
              isSplitDark
                ? 'bg-[#05090D] text-white border-t border-white/[0.06]'
                : 'bg-white text-[#0C141C] border-t border-[#0C141C]/[0.07]'
            }`}
          >
            <div className="max-w-[1160px] mx-auto px-6 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
              <Reveal
                className={`lg:col-span-5 space-y-5 ${chapter.reverse ? 'lg:order-2' : ''}`}
              >
                <p
                  className={`text-xs font-semibold tracking-[0.2em] uppercase ${
                    isSplitDark ? 'text-[#E3B657]' : 'text-[#A9761C]'
                  }`}
                >
                  {t(chapter.kicker, locale)}
                </p>
                {chapter.metric && (
                  <p
                    dir="ltr"
                    className={`text-sm font-semibold tabular-nums inline-block ${
                      isSplitDark ? 'text-white/55' : 'text-[#6E6A66]'
                    }`}
                  >
                    {t(chapter.metric, locale)}
                  </p>
                )}
                <h2
                  className={`font-editorial text-[clamp(2rem,4vw,3.3rem)] leading-[1.08] text-balance ${
                    isSplitDark ? 'text-white' : 'text-[#0C141C]'
                  }`}
                >
                  {t(chapter.title, locale)}
                </h2>
                <p
                  className={`text-base md:text-[17px] leading-relaxed ${
                    isSplitDark ? 'text-white/74' : 'text-[#6E6A66]'
                  }`}
                >
                  {t(chapter.body, locale)}
                </p>
              </Reveal>

              <div className={`lg:col-span-7 ${chapter.reverse ? 'lg:order-1' : ''}`}>
                <div
                  className={`relative aspect-[16/10] w-full rounded-[28px] overflow-hidden ${
                    isSplitDark
                      ? 'border border-white/[0.08]'
                      : 'border border-[#0C141C]/[0.07] shadow-[0_24px_60px_rgba(12,20,28,0.08)]'
                  }`}
                >
                  <MediaCycle sources={[chapter.image]} alt={t(chapter.alt, locale)} loading="lazy" />
                </div>
              </div>
            </div>
          </section>
        );
      })}

      {/* ACT 4 — Interactive Finish & Color Explorer (Architectural Swatch Monolith — Zero Image Duplication!) */}
      {variants.length > 1 && (
        <section
          id="finishes"
          className="scroll-mt-subnav bg-[#F2F2F2] text-[#0C141C] py-28 md:py-36 border-t border-[#0C141C]/[0.07]"
        >
          <div className="max-w-[1200px] mx-auto px-6 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-14 items-center">
            <div className="lg:col-span-6">
              {/* Product finish stage: the colour reel for the ring and watch pages, a swatch monolith for other devices */}
              <div className="relative aspect-[4/3] w-full rounded-[36px] overflow-hidden bg-white border border-[#0C141C]/[0.06] shadow-[0_24px_60px_rgba(12,20,28,0.06)] flex items-center justify-center p-4">
                {colorReel ? (
                  <ColorReelStage
                    key={product.slug}
                    reel={colorReelWithStills ?? colorReel}
                    colorId={activeVariant.id}
                    colorHex={activeVariant.colorHex}
                    alt={`${t(product.name, locale)} — ${t(activeVariant.colorName, locale)}`}
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="w-56 h-56 md:w-64 md:h-64 rounded-full transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] shadow-[inset_-18px_-22px_40px_rgba(5,9,13,0.28),inset_12px_14px_28px_rgba(255,255,255,0.24),0_28px_60px_rgba(12,20,28,0.22)] ring-1 ring-black/10"
                    style={{ backgroundColor: activeVariant.colorHex }}
                  />
                )}
                <div className="absolute bottom-6 inset-x-6 flex items-center justify-between text-xs text-[#6E6A66]">
                  <span className="font-medium text-[#0C141C]">
                    {t(activeVariant.colorName, locale)}
                  </span>
                  <span dir="ltr" className="tabular-nums">
                    {activeVariant.sku}
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-7">
              <p className="text-sm font-semibold tracking-[0.2em] uppercase text-[#A9761C]">
                {ui.productExp.finish}
              </p>
              <h2 className="font-editorial text-[clamp(2.4rem,4.5vw,3.7rem)] leading-[1.08] text-[#0C141C]">
                {ui.productExp.exploreFinish}
              </h2>
              <p className="text-base text-[#6E6A66] leading-relaxed">
                {ui.productExp.finishConceptualHint}
              </p>

              <div className="pt-2">
                <p className="text-sm text-[#6E6A66] mb-3">
                  {ui.productExp.selectedFinish}:{' '}
                  <span className="font-semibold text-[#0C141C]">
                    {t(activeVariant.colorName, locale)}
                  </span>
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  {variants.map((variant, idx) => {
                    const selected = idx === selectedFinishIdx;
                    // Finishes outside the colour reel (with no film frame and no still) stay visible but do nothing.
                    const inert = Boolean(
                      colorReel &&
                        colorReel.stops[variant.id] === undefined &&
                        colorReel.stills?.[variant.id] === undefined
                    );
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => {
                          if (!inert) setSelectedFinishIdx(idx);
                        }}
                        aria-disabled={inert || undefined}
                        aria-pressed={selected}
                        className={`h-12 px-5 rounded-full border inline-flex items-center gap-3 text-base font-medium transition-all ${
                          selected
                            ? 'bg-[#0C141C] text-white border-[#0C141C]'
                            : 'bg-white text-[#0C141C] border-[#0C141C]/[0.12] hover:border-[#0C141C]/40'
                        }`}
                      >
                        <span
                          className="w-5 h-5 rounded-full ring-1 ring-white/40 shrink-0"
                          style={{ backgroundColor: variant.colorHex }}
                        />
                        <span>{t(variant.colorName, locale)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {activeVariant.ringSizes && activeVariant.ringSizes.length > 0 && (
                <div className="pt-2 text-sm text-[#6E6A66]">
                  <span className="text-xs text-[#6E6A66]">{ui.productExp.availableSizes}: </span>
                  <span dir="ltr" className="font-medium text-[#0C141C] tabular-nums">
                    {activeVariant.ringSizes.join(' · ')} mm
                  </span>
                </div>
              )}

              <div className="pt-3">
                <button
                  type="button"
                  onClick={() => navigate({ name: 'buy', slug: product.slug })}
                  className="h-12 px-8 rounded-full bg-[#0C141C] text-white text-base font-semibold hover:bg-[#1E2B38] transition-colors inline-flex items-center gap-2"
                >
                  <span>{canBuy ? ui.actions.buy : ui.pdp.viewDetails}</span>
                  <Chevron className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ACT 5 — "In the Box" Architectural Still Life */}
      {story.showInTheBoxStill && product.inTheBox.length > 0 && (
        <section
          id="in-the-box"
          className="scroll-mt-subnav bg-white text-[#0C141C] py-24 md:py-28 border-t border-[#0C141C]/[0.07]"
        >
          <div className="max-w-[1160px] mx-auto px-6 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5 space-y-6">
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#A9761C]">
                {ui.productExp.inTheBox}
              </p>
              <h2 className="font-editorial text-[clamp(2rem,3.8vw,3.1rem)] leading-[1.08]">
                {ui.productExp.boxTitle}
              </h2>
              <p className="text-sm text-[#6E6A66] leading-relaxed">{ui.productExp.boxSubtitle}</p>
              <ul className="space-y-3 pt-2 border-t border-[#0C141C]/[0.08]">
                {product.inTheBox.map((item) => (
                  <li key={item.en} className="flex items-start gap-3 text-[15px] text-[#0C141C]">
                    <Check
                      className="w-4 h-4 text-[#A9761C] shrink-0 mt-1"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <span>{t(item, locale)}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-7">
              <div className="relative aspect-[4/3] w-full rounded-[28px] overflow-hidden border border-[#0C141C]/[0.06]">
                <MediaCycle
                  sources={[product.inTheBoxImage?.trim() || CONCEPT_MEDIA.accessoryStudioStill]}
                  alt={ui.productExp.boxTitle}
                  loading="lazy"
                  fit="cover"
                  objectPosition="object-center"
                  scrimOpacity={0}
                />
                <div aria-hidden="true" className="absolute inset-0 pointer-events-none bg-[#05090D]/[0.18]" />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ACT 6 — Apple-Level Categorized Technical Specifications */}
      <GroupedSpecsSection
        id="specs"
        eyebrow={ui.productExp.specsEyebrow}
        title={ui.productExp.specsTitle}
        groups={specGroups}
        note={ui.productExp.specsDisclaimer}
      />

      {/* ACT 7 — Closing Purchase & Related Devices Band */}
      <section className="bg-[#0C141C] text-white pt-24 pb-32 md:pt-28 md:pb-36">
        <div className="max-w-[1060px] mx-auto px-6 md:px-8 text-center">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#E3B657] mb-4">
            {t(product.name, locale)}
          </p>
          <h2 className="font-editorial text-[clamp(2.2rem,4.4vw,3.6rem)] leading-[1.08] text-white text-balance">
            {t(story.closingTitle, locale)}
          </h2>
          <p className="mt-4 max-w-xl mx-auto text-base text-white/74 leading-relaxed">
            {t(story.closingBody, locale)}
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => navigate({ name: 'buy', slug: product.slug })}
              className="h-11 px-7 rounded-full border border-transparent bg-[#E0AC3E] text-[#05090D] text-sm font-semibold hover:bg-[#E3B657] transition-colors"
            >
              {canBuy ? ui.actions.buy : ui.pdp.viewDetails}
            </button>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-white/60">
            <span className="inline-flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#E3B657]" strokeWidth={1.5} aria-hidden="true" />
              <span>{ui.pdp.codNote}</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#E3B657]" strokeWidth={1.5} aria-hidden="true" />
              <span>{ui.pdp.warrantyNote}</span>
            </span>
          </div>

          {/* Related Dedicated Product Destinations */}
          {relatedProducts.length > 0 && (
            <div className="mt-20 pt-14 border-t border-white/[0.1] text-start">
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#E3B657] mb-2">
                {ui.productExp.relatedEyebrow}
              </p>
              <h3 className="font-editorial text-2xl md:text-3xl text-white mb-8">
                {ui.productExp.relatedTitle}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {relatedProducts.map((rel) => (
                  <div
                    key={rel.id}
                    className="rounded-2xl bg-[#141F2B]/80 border border-white/[0.08] p-6 flex flex-col justify-between gap-6"
                  >
                    <div>
                      <p dir="ltr" className="text-xs text-[#E3B657] mb-1.5 inline-block">
                        {rel.code}
                      </p>
                      <h4 className="text-xl font-semibold text-white">
                        {t(rel.name, locale)}
                      </h4>
                      <p className="text-sm text-white/68 mt-2 leading-relaxed">
                        {t(rel.shortDescription, locale)}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-4 pt-4 border-t border-white/[0.08]">
                      <span className="text-sm font-semibold text-white tabular-nums">
                        {formatCurrency(rel.variants[0].priceEgp, locale)}
                      </span>
                      <div className="flex items-center gap-4 text-xs font-semibold">
                        <button
                          type="button"
                          onClick={() =>
                            navigate(rel.storyRoute ?? { name: 'product', slug: rel.slug })
                          }
                          className="apple-link text-white"
                        >
                          <span>{ui.actions.learnMore}</span>
                          <Chevron className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate({ name: 'buy', slug: rel.slug })}
                          className="apple-link text-[#E3B657]"
                        >
                          <span>{ui.actions.buy}</span>
                          <Chevron className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
      </div>

      {/* Floating Bottom Product Navigation Dock (outside transformed page wrapper) */}
      <ProductSubNav
        title={t(product.name, locale)}
        tone={isDarkHero ? 'dark' : 'light'}
        items={subNavItems}
        activeId={activeSectionId}
        buySlug={product.slug}
        canBuy={canBuy}
        priceLabel={canBuy ? priceSummary : ui.shop.comingSoon}
      />
    </>
  );
}
