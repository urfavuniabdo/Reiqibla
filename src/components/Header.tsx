import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Menu, Search, ShoppingBag, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useCms } from '../context/CmsContext';
import { t } from '../utils/format';
import { BrandMark } from './BrandMark';
import { MegaMenu } from './MegaMenu';

export function Header() {
  const {
    locale,
    ui,
    route,
    navigate,
    toggleLocale,
    cartCount,
    setCartDrawerOpen,
    setSearchOpen,
  } = useApp();
  const { cms } = useCms();
  const announcement = cms.siteTexts.announcementBar;

  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [pastHomeHero, setPastHomeHero] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const [navPill, setNavPill] = useState<{ left: number; width: number } | null>(null);

  // Dark cinema pages keep cohesive obsidian glass; Home transitions smoothly once past its opening hero
  const isDarkProductSlug =
    route.name === 'product' &&
    (route.slug === 'zikr-ring-jood-lite' ||
      route.slug === 'complete-faith-duo' ||
      route.slug === 'qwatch-silicone-strap');
  const isDarkCategorySlug = route.name === 'category' && route.slug === 'tasbih-rings';
  const isPersistentDarkRoute =
    route.name === 'zikr-ring' ||
    route.name === 'about' ||
    isDarkProductSlug ||
    isDarkCategorySlug;
  const isHomeDarkHero = route.name === 'home' && !pastHomeHero;

  const useDarkChrome = (isPersistentDarkRoute || isHomeDarkHero) && !megaOpen && !mobileOpen;

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      setPastHomeHero(y > Math.max(360, window.innerHeight * 0.78));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [route]);

  useEffect(() => {
    setMegaOpen(false);
    setMobileOpen(false);
  }, [route]);

  const smoothEase = 'duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]';

  const navLinkClass = (active: boolean) =>
    `relative z-10 h-8 px-3 xl:px-3.5 inline-flex items-center rounded-full text-[12.5px] whitespace-nowrap shrink-0 transition-colors ${smoothEase} ${
      active
        ? 'text-[#05090D] font-semibold'
        : useDarkChrome
          ? 'text-white/75 hover:text-white font-medium'
          : 'text-[#6E6A66] hover:text-[#0C141C] font-medium'
    }`;

  // Slide the active pill to the current page button whenever the route or layout changes.
  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const measure = () => {
      const active = nav.querySelector<HTMLElement>('[data-nav-active="true"]');
      if (!active || active.offsetWidth === 0) return;
      setNavPill({ left: active.offsetLeft, width: active.offsetWidth });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(nav);
    window.addEventListener('resize', measure);
    if (document.fonts?.ready) {
      document.fonts.ready.then(measure).catch(() => {});
    }
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [route, locale, ui.nav.home, ui.nav.shop, ui.nav.watches, ui.nav.rings, ui.nav.accessories, ui.nav.ecosystem, ui.nav.support]);

  const iconBtnClass = `transition-colors ${smoothEase} ${
    useDarkChrome
      ? 'text-white/85 hover:text-white hover:bg-white/10'
      : 'text-[#0C141C] hover:bg-[#0C141C]/[0.06]'
  }`;

  return (
    <>
      {announcement.enabled && t(announcement.text, locale).trim().length > 0 && (
        <div
          style={{ backgroundColor: announcement.bgColor, color: announcement.textColor }}
          className="fixed top-0 inset-x-0 z-50 h-8 px-4 flex items-center justify-center text-[11.5px] font-medium tracking-wide text-center truncate"
        >
          {t(announcement.text, locale)}
        </div>
      )}
      <header
        className={`fixed ${announcement.enabled ? 'top-8' : 'top-0'} inset-x-0 z-40 h-[52px] backdrop-blur-xl border-b transition-[background-color,border-color,box-shadow] ${smoothEase} ${
          useDarkChrome
            ? scrolled
              ? 'bg-[#05090D]/90 border-white/[0.1] shadow-[0_6px_24px_rgba(0,0,0,0.28)]'
              : 'bg-[#05090D]/62 border-white/[0.06]'
            : scrolled
              ? 'bg-[#FFFFFF]/94 border-[#0C141C]/[0.09] shadow-[0_4px_20px_rgba(12,20,28,0.05)]'
              : 'bg-[#FFFFFF]/82 border-[#0C141C]/[0.06]'
        }`}
      >
        <div className="max-w-[1160px] mx-auto h-full px-5 md:px-8 flex items-center justify-between gap-4">
          {/* Brand wordmark */}
          <button
            type="button"
            onClick={() => navigate({ name: 'home' })}
            aria-label="iQibla Egypt"
            className="focus-visible:outline-offset-4 shrink-0"
          >
            <BrandMark
              className="text-[17px]"
              tone={useDarkChrome ? 'light' : 'dark'}
            />
          </button>

          {/* Apple-inspired single-line global navigation with a sliding active pill */}
          <nav
            ref={navRef}
            aria-label="Primary"
            className="relative hidden lg:flex items-center gap-1.5 xl:gap-2.5"
          >
            {navPill && (
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute left-0 top-0 h-8 rounded-full bg-[#E6E2DA] border border-[#E6E2DA] shadow-[0_4px_16px_rgba(12,20,28,0.18)] transition-[transform,width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${smoothEase}`}
                style={{
                  width: `${navPill.width}px`,
                  transform: `translate3d(${navPill.left}px, 0, 0)`,
                }}
              />
            )}

            <button
              type="button"
              data-nav-active={route.name === 'home'}
              aria-current={route.name === 'home' ? 'page' : undefined}
              onMouseEnter={() => setMegaOpen(false)}
              onClick={() => navigate({ name: 'home' })}
              className={navLinkClass(route.name === 'home')}
            >
              {ui.nav.home}
            </button>

            <button
              type="button"
              data-nav-active={route.name === 'shop' || route.name === 'buy' || route.name === 'product'}
              aria-current={
                route.name === 'shop' || route.name === 'buy' || route.name === 'product'
                  ? 'page'
                  : undefined
              }
              onMouseEnter={() => setMegaOpen(true)}
              onClick={() => {
                setMegaOpen(false);
                navigate({ name: 'shop', category: 'all' });
              }}
              className={navLinkClass(route.name === 'shop' || route.name === 'buy' || route.name === 'product')}
            >
              {ui.nav.shop}
            </button>

            <button
              type="button"
              data-nav-active={
                (route.name === 'category' && route.slug === 'watches') || route.name === 'qwatch'
              }
              aria-current={
                (route.name === 'category' && route.slug === 'watches') || route.name === 'qwatch'
                  ? 'page'
                  : undefined
              }
              onMouseEnter={() => setMegaOpen(false)}
              onClick={() => navigate({ name: 'category', slug: 'watches' })}
              className={navLinkClass(
                (route.name === 'category' && route.slug === 'watches') || route.name === 'qwatch'
              )}
            >
              {ui.nav.watches}
            </button>

            <button
              type="button"
              data-nav-active={
                (route.name === 'category' && route.slug === 'tasbih-rings') ||
                route.name === 'zikr-ring'
              }
              aria-current={
                (route.name === 'category' && route.slug === 'tasbih-rings') ||
                route.name === 'zikr-ring'
                  ? 'page'
                  : undefined
              }
              onMouseEnter={() => setMegaOpen(false)}
              onClick={() => navigate({ name: 'category', slug: 'tasbih-rings' })}
              className={navLinkClass(
                (route.name === 'category' && route.slug === 'tasbih-rings') ||
                  route.name === 'zikr-ring'
              )}
            >
              {ui.nav.rings}
            </button>

            <button
              type="button"
              data-nav-active={route.name === 'category' && route.slug === 'other-accessories'}
              aria-current={
                route.name === 'category' && route.slug === 'other-accessories' ? 'page' : undefined
              }
              onMouseEnter={() => setMegaOpen(false)}
              onClick={() => navigate({ name: 'category', slug: 'other-accessories' })}
              className={navLinkClass(
                route.name === 'category' && route.slug === 'other-accessories'
              )}
            >
              {ui.nav.accessories}
            </button>

            <button
              type="button"
              data-nav-active={route.name === 'ecosystem'}
              aria-current={route.name === 'ecosystem' ? 'page' : undefined}
              onMouseEnter={() => setMegaOpen(false)}
              onClick={() => navigate({ name: 'ecosystem' })}
              className={navLinkClass(route.name === 'ecosystem')}
            >
              {ui.nav.ecosystem}
            </button>

            <button
              type="button"
              data-nav-active={route.name === 'support' || route.name === 'tracking'}
              aria-current={route.name === 'support' || route.name === 'tracking' ? 'page' : undefined}
              onMouseEnter={() => setMegaOpen(false)}
              onClick={() => navigate({ name: 'support', section: 'faq' })}
              className={navLinkClass(route.name === 'support' || route.name === 'tracking')}
            >
              {ui.nav.support}
            </button>
          </nav>

          {/* Compact Utility Cluster */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={ui.nav.search}
              className={`w-8 h-8 rounded-full inline-flex items-center justify-center transition-colors shrink-0 ${iconBtnClass}`}
            >
              <Search className="w-[15px] h-[15px]" strokeWidth={1.5} />
            </button>

            <button
              type="button"
              onClick={toggleLocale}
              aria-label={ui.nav.languageLabel}
              className={`h-8 px-2.5 rounded-full text-[11.5px] font-semibold transition-colors whitespace-nowrap shrink-0 ${iconBtnClass}`}
            >
              {ui.nav.languageSwitch}
            </button>

            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              aria-label={`${ui.nav.bag} (${cartCount})`}
              className={`relative h-8 px-2.5 rounded-full inline-flex items-center gap-1 transition-colors shrink-0 ${iconBtnClass}`}
            >
              <ShoppingBag className="w-[15px] h-[15px]" strokeWidth={1.5} />
              <span className="text-[11.5px] font-semibold tabular-nums" data-testid="header-cart-count">
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? ui.nav.close : ui.nav.menu}
              aria-expanded={mobileOpen}
              className={`lg:hidden w-8 h-8 rounded-full inline-flex items-center justify-center transition-colors shrink-0 ${iconBtnClass}`}
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Desktop Mega Menu */}
      {megaOpen && (
        <>
          <div
            className="hidden lg:block fixed inset-0 top-[52px] z-30 bg-[#05090D]/35 backdrop-blur-[2px]"
            onClick={() => setMegaOpen(false)}
          />
          <MegaMenu onClose={() => setMegaOpen(false)} />
        </>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 top-[52px] z-40 bg-[#FFFFFF] overflow-y-auto animate-page-enter"
          role="dialog"
          aria-modal="true"
          aria-label={ui.nav.menu}
        >
          <div className="px-7 py-10 flex flex-col gap-8">
            <nav className="flex flex-col divide-y divide-[#0C141C]/[0.07]">
              {[
                { label: ui.nav.home, route: { name: 'home' as const } },
                { label: ui.nav.shop, route: { name: 'shop' as const, category: 'all' as const } },
                { label: ui.nav.watches, route: { name: 'category' as const, slug: 'watches' as const } },
                { label: ui.nav.rings, route: { name: 'category' as const, slug: 'tasbih-rings' as const } },
                { label: ui.nav.accessories, route: { name: 'category' as const, slug: 'other-accessories' as const } },
                { label: ui.nav.ecosystem, route: { name: 'ecosystem' as const } },
                { label: ui.nav.track, route: { name: 'tracking' as const } },
                { label: ui.nav.about, route: { name: 'about' as const } },
                { label: ui.nav.support, route: { name: 'support' as const, section: 'faq' as const } },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => navigate(item.route)}
                  className="py-4 text-start text-[22px] font-medium text-[#0C141C] hover:text-[#A9761C] transition-colors"
                >
                  {item.label}
                </button>
              ))}
            </nav>

            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  navigate({ name: 'shop', category: 'all' });
                }}
                className="w-full h-12 rounded-full bg-[#0C141C] text-white text-sm font-medium"
              >
                {ui.nav.megaViewAll}
              </button>
              <p className="text-xs text-center text-[#6E6A66]">{ui.home.finalCtaKicker}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
