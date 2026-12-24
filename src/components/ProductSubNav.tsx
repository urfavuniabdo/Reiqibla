import { useApp } from '../context/AppContext';
import { openPurchase } from '../config/purchase';

export interface SubNavItem {
  id: string;
  label: string;
}

interface ProductSubNavProps {
  title: string;
  tone?: 'dark' | 'light';
  items: SubNavItem[];
  activeId?: string;
  buySlug: string;
  canBuy?: boolean;
  priceLabel?: string;
}

/**
 * Refined floating bottom dock for product storytelling pages.
 * Keeps the exact section shortcuts and purchase action accessible while scrolling
 * without ever stacking under the global header or clipping the product title.
 */
export function ProductSubNav({
  title,
  tone = 'light',
  items,
  activeId,
  buySlug,
  canBuy = true,
  priceLabel,
}: ProductSubNavProps) {
  const { ui } = useApp();

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const isDark = tone === 'dark';

  return (
    <div
      className="fixed bottom-4 sm:bottom-5 inset-x-0 z-30 flex justify-center px-3 sm:px-6 pointer-events-none"
      role="region"
      aria-label={title}
    >
      <div
        className={`pointer-events-auto max-w-full flex items-center gap-1.5 sm:gap-2 p-1.5 rounded-full backdrop-blur-xl shadow-[0_14px_40px_rgba(5,9,13,0.18)] border transition-colors ${
          isDark
            ? 'bg-[#0C141C]/86 border-white/[0.12] text-white'
            : 'bg-[#FFFFFF]/92 border-[#0C141C]/[0.1] text-[#0C141C]'
        }`}
      >
        {/* Scrollable section links */}
        <nav
          aria-label={title}
          className="flex items-center gap-0.5 sm:gap-1 overflow-x-auto no-scrollbar max-w-[66vw] sm:max-w-none px-1"
        >
          {items.map((item) => {
            const isActive = activeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className={`px-3 sm:px-3.5 py-2 rounded-full text-[11.5px] sm:text-[12.5px] font-medium whitespace-nowrap shrink-0 transition-all ${
                  isActive
                    ? isDark
                      ? 'bg-white/14 text-[#E3B657]'
                      : 'bg-[#0C141C]/[0.08] text-[#0C141C] font-semibold'
                    : isDark
                      ? 'text-white/70 hover:text-white hover:bg-white/[0.06]'
                      : 'text-[#6E6A66] hover:text-[#0C141C] hover:bg-[#0C141C]/[0.04]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Subtle divider + optional price + Buy CTA */}
        <span
          aria-hidden="true"
          className={`hidden md:block w-px h-5 shrink-0 ${
            isDark ? 'bg-white/15' : 'bg-[#0C141C]/12'
          }`}
        />

        {priceLabel && (
          <span
            className={`hidden lg:inline px-2 text-xs font-medium tabular-nums whitespace-nowrap shrink-0 ${
              isDark ? 'text-white/72' : 'text-[#6E6A66]'
            }`}
          >
            {priceLabel}
          </span>
        )}

        <button
          type="button"
          onClick={() => openPurchase(buySlug)}
          className={`h-9 px-4 sm:px-5 rounded-full text-[12px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
            canBuy
              ? isDark
                ? 'bg-[#E0AC3E] text-[#05090D] hover:bg-[#E3B657]'
                : 'bg-[#0C141C] text-white hover:bg-[#1E2B38]'
              : isDark
                ? 'bg-white/15 text-white hover:bg-white/25'
                : 'bg-[#E6E2DA] text-[#0C141C] hover:bg-[#E6E2DA]'
          }`}
        >
          {canBuy ? ui.actions.buy : ui.pdp.viewDetails}
        </button>
      </div>
    </div>
  );
}
