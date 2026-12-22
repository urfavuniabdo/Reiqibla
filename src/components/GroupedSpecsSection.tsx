import {
  BatteryCharging,
  Compass,
  Layers,
  Monitor,
  Package,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import type { SpecCategoryGroup, SpecGroupIcon } from '../types/store';
import { useApp } from '../context/AppContext';
import { t } from '../utils/format';

interface GroupedSpecsSectionProps {
  id?: string;
  eyebrow: string;
  title: string;
  groups: SpecCategoryGroup[];
  note?: string;
}

const ICON_MAP: Record<SpecGroupIcon, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  layers: Layers,
  monitor: Monitor,
  compass: Compass,
  battery: BatteryCharging,
  shield: ShieldCheck,
  smartphone: Smartphone,
  package: Package,
  sparkles: Sparkles,
};

/**
 * Apple.com-inspired categorized technical specifications ledger.
 * Clean 12-column architectural grid per category with hairline dividers, aligned values,
 * uniform strokeWidth={1.5} lucide-react icons, and generous whitespace.
 */
export function GroupedSpecsSection({
  id = 'specs',
  eyebrow,
  title,
  groups,
  note,
}: GroupedSpecsSectionProps) {
  const { locale } = useApp();

  return (
    <section
      id={id}
      className="scroll-mt-subnav bg-[#FFFFFF] border-t border-[#0C141C]/[0.08] py-24 md:py-32"
    >
      <div className="max-w-[1060px] mx-auto px-6 md:px-8">
        <div className="max-w-2xl mb-16 md:mb-20">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#A9761C] mb-3">
            {eyebrow}
          </p>
          <h2 className="font-editorial text-[clamp(2.2rem,4.4vw,3.6rem)] leading-[1.08] text-[#0C141C]">
            {title}
          </h2>
        </div>

        <div className="divide-y divide-[#0C141C]/[0.1] border-y border-[#0C141C]/[0.1]">
          {groups.map((group) => {
            const Icon = ICON_MAP[group.icon] ?? Layers;
            return (
              <div
                key={group.id}
                className="py-10 md:py-12 grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 items-start"
              >
                {/* Category Heading Column */}
                <div className="md:col-span-4 flex items-center gap-3">
                  <Icon
                    className="w-5 h-5 text-[#A9761C] shrink-0"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <h3 className="text-[17px] md:text-[18px] font-semibold text-[#0C141C] tracking-tight">
                    {t(group.title, locale)}
                  </h3>
                </div>

                {/* Spec Rows Column */}
                <dl className="md:col-span-8 divide-y divide-[#0C141C]/[0.07]">
                  {group.items.map((item) => (
                    <div
                      key={item.label.en}
                      className="py-3.5 first:pt-0 last:pb-0 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-6 items-baseline"
                    >
                      <dt className="sm:col-span-5 text-[13.5px] text-[#6E6A66]">
                        {t(item.label, locale)}
                      </dt>
                      <dd className="sm:col-span-7 text-[14.5px] font-medium text-[#0C141C] leading-relaxed">
                        {t(item.value, locale)}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            );
          })}
        </div>

        {note && (
          <p className="mt-8 text-xs text-[#6E6A66] leading-relaxed max-w-2xl">{note}</p>
        )}
      </div>
    </section>
  );
}
