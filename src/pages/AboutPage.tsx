import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AmbientFilm } from '../components/AmbientFilm';
import { MediaThumb } from '../components/MediaThumb';
import { CmsSectionList } from '../components/CmsSectionList';
import { useCms } from '../context/CmsContext';
import { getAboutMedia } from '../data/aboutMedia';
import { DEFAULT_ABOUT_HERO_DIM, clampDim } from '../utils/dimming';

export function AboutPage() {
  const { isRtl, ui, navigate } = useApp();
  const { cms, getSectionsForPage } = useCms();
  const media = getAboutMedia(cms.siteTexts.aboutMedia);
  const sections = getSectionsForPage('about');
  const Chevron = isRtl ? ChevronLeft : ChevronRight;

  return (
    <div className="animate-page-enter bg-[#FFFFFF]">
      {/* Dark Architectural Hero */}
      <AmbientFilm
        sources={media.hero}
        alt={ui.about.title}
        tone="dark"
        dim={clampDim(cms.siteTexts.aboutHeroDimOpacity, DEFAULT_ABOUT_HERO_DIM)}
        className="min-h-[78vh] flex items-center"
      >
        <div className="max-w-[840px] mx-auto px-6 pt-28 pb-20 text-center">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#E3B657] mb-4">
            {ui.about.kicker}
          </p>
          <h1 className="font-editorial text-[clamp(2.5rem,5.2vw,4.5rem)] text-white leading-[1.08] text-balance">
            {ui.about.title}
          </h1>
          <p className="mt-5 text-base md:text-lg text-white/75 leading-relaxed max-w-2xl mx-auto">
            {ui.about.subtitle}
          </p>
        </div>
      </AmbientFilm>

      <section className="bg-white border-b border-[#0C141C]/[0.06] py-20 md:py-28">
        <div className="max-w-[1160px] mx-auto px-5 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5">
            <h2 className="font-editorial text-[clamp(2rem,3.4vw,2.9rem)] text-[#0C141C] leading-tight">
              {ui.about.philosophyTitle}
            </h2>
          </div>
          <div className="lg:col-span-7 space-y-5 text-[15px] text-[#6E6A66] leading-[1.85]">
            <p>{ui.about.philosophyBody1}</p>
            <p>{ui.about.philosophyBody2}</p>
          </div>
        </div>

        {media.gallery.length > 0 && (
          <div className="max-w-[1160px] mx-auto px-5 md:px-8 mt-14 grid grid-cols-1 md:grid-cols-2 gap-6">
            {media.gallery.map((src, index) => (
              <div key={`${index}-${src}`} className="aspect-[16/10] rounded-2xl overflow-hidden bg-[#F2F2F2]">
                <MediaThumb
                  src={src}
                  alt={isRtl ? `صورة فلسفة iQibla ${index + 1}` : `iQibla philosophy image ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        )}
      </section>

      {sections.length > 0 && <CmsSectionList sections={sections} />}

      <section className="max-w-[1160px] mx-auto px-5 md:px-8 py-20 md:py-24">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {ui.about.values.map((val, i) => (
            <div key={val.title} className="pt-6 border-t border-[#E0AC3E]/45">
              <p className="text-xs font-medium text-[#A9761C] tabular-nums mb-2">0{i + 1}.</p>
              <h3 className="text-lg font-semibold text-[#0C141C]">{val.title}</h3>
              <p className="text-sm text-[#6E6A66] mt-2 leading-relaxed">{val.body}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <button
            type="button"
            onClick={() => navigate({ name: 'shop', category: 'all' })}
            className="h-11 px-7 rounded-full border border-transparent bg-[#0C141C] text-white text-sm font-medium inline-flex items-center gap-2 hover:bg-[#1E2B38] transition-colors"
          >
            <span>{ui.about.exploreCta}</span>
            <Chevron className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
}
