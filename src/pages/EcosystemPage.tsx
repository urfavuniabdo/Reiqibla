import { useState } from 'react';
import { BookOpen, Clock, Compass } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CONCEPT_MEDIA } from '../data/products';
import { AmbientFilm } from '../components/AmbientFilm';
import { SmartImage } from '../components/SmartImage';
import { Reveal } from '../components/Reveal';

export function EcosystemPage() {
  const { ui, navigate } = useApp();
  const [activeTabId, setActiveTabId] = useState<'prayer' | 'qibla' | 'quran'>('prayer');

  const tabs = ui.ecosystemPage.tabs;
  const activeTab = tabs.find((tab) => tab.id === activeTabId) ?? tabs[0];

  const Icon =
    activeTab.id === 'qibla' ? Compass : activeTab.id === 'quran' ? BookOpen : Clock;

  return (
    <div className="bg-[#FAF9F6] text-[#0C141C] animate-page-enter">
      {/* Act 1: Clean alabaster headline above sunlit orbital brass film */}
      <section className="bg-[#FAF9F6] pt-28 pb-10 md:pt-32 md:pb-12 px-6 text-center">
        <div className="max-w-[820px] mx-auto">
          <p className="text-xs md:text-sm font-semibold tracking-[0.2em] uppercase text-[#8C6A24] mb-4">
            {ui.ecosystemPage.eyebrow}
          </p>
          <h1 className="font-editorial text-[clamp(2.6rem,5.5vw,4.8rem)] leading-[1.06] text-[#0C141C] text-balance">
            {ui.ecosystemPage.heroTitle}
          </h1>
          <p className="mt-5 max-w-xl mx-auto text-base md:text-lg text-[#414B54] leading-relaxed">
            {ui.ecosystemPage.heroSubtitle}
          </p>
        </div>
      </section>

      <AmbientFilm
        src={CONCEPT_MEDIA.ecosystemWaves}
        alt={ui.ecosystemPage.eyebrow}
        tone="light"
        className="h-[52vh] md:h-[62vh]"
        overlayClassName="bg-gradient-to-b from-[#FAF9F6]/65 via-transparent to-transparent"
      />

      {/* Act 2: Interactive feature showcase */}
      <section className="bg-white border-y border-[#0C141C]/[0.07] py-24 md:py-28">
        <div className="max-w-[1100px] mx-auto px-6 md:px-8">
          <div
            role="tablist"
            aria-label={ui.ecosystemPage.tabsLabel}
            className="flex flex-wrap items-center justify-center gap-2 border-b border-[#0C141C]/[0.08] pb-6 mb-14"
          >
            {tabs.map((tab) => {
              const selected = tab.id === activeTabId;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTabId(tab.id as 'prayer' | 'qibla' | 'quran')}
                  className={`h-10 px-6 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
                    selected
                      ? 'bg-[#0C141C] text-white'
                      : 'text-[#565F67] hover:bg-[#F2EDE3] hover:text-[#0C141C]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <Reveal key={activeTab.id} className="lg:col-span-6 space-y-5">
              <div className="w-12 h-12 rounded-full bg-[#F7F2E6] border border-[#C89E46]/30 flex items-center justify-center text-[#8C6A24]">
                <Icon className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
              </div>
              <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#8C6A24]">
                {activeTab.metric}
              </p>
              <h2 className="font-editorial text-[clamp(2rem,3.8vw,3rem)] leading-[1.1] text-[#0C141C]">
                {activeTab.title}
              </h2>
              <p className="text-base text-[#565F67] leading-relaxed max-w-lg">
                {activeTab.body}
              </p>
            </Reveal>

            <div className="lg:col-span-6">
              <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#0C141C] flex items-center justify-center p-10 text-white">
                {/* Architectural concentric dial visual symbolizing calm connection */}
                <svg
                  viewBox="0 0 360 360"
                  fill="none"
                  className="absolute inset-0 w-full h-full opacity-55"
                  aria-hidden="true"
                >
                  <circle cx="180" cy="180" r="150" stroke="rgba(200,158,70,0.22)" strokeWidth="1" />
                  <circle cx="180" cy="180" r="108" stroke="rgba(200,158,70,0.35)" strokeWidth="1" />
                  <circle cx="180" cy="180" r="64" stroke="rgba(200,158,70,0.55)" strokeWidth="1" />
                </svg>

                <div className="relative z-10 text-center space-y-3">
                  <Icon className="w-10 h-10 text-[#DFBD74] mx-auto" strokeWidth={1.4} />
                  <p className="font-editorial text-3xl text-white">{activeTab.label}</p>
                  <p className="text-xs tracking-[0.16em] uppercase text-[#DFBD74]">
                    {activeTab.metric}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Act 3: Duo Pairing Closing Band */}
      <section className="bg-[#0C141C] text-white">
        <div className="max-w-[1160px] mx-auto px-6 md:px-8 py-24 md:py-28 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#DFBD74] mb-4">
              {ui.home.bundleKicker}
            </p>
            <h2 className="font-editorial text-[clamp(2rem,4vw,3.2rem)] leading-[1.1] text-white">
              {ui.ecosystemPage.closingTitle}
            </h2>
            <p className="mt-5 text-base text-white/70 leading-relaxed">
              {ui.ecosystemPage.closingBody}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => navigate({ name: 'buy', slug: 'complete-faith-duo' })}
                className="h-11 px-7 rounded-full bg-[#C89E46] text-[#05090D] text-sm font-semibold hover:bg-[#DFBD74] transition-colors"
              >
                {ui.actions.buy}
              </button>
              <button
                type="button"
                onClick={() => navigate({ name: 'bundles' })}
                className="apple-link h-11 px-2 text-sm font-medium text-white/90"
              >
                {ui.home.bundleCta}
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="aspect-[16/10] w-full rounded-2xl overflow-hidden border border-white/[0.08]">
              <SmartImage
                src={CONCEPT_MEDIA.duoSculpture}
                alt={ui.ecosystemPage.closingTitle}
                tone="dark"
                className="w-full h-full"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
