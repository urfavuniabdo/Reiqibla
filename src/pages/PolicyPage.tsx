import { useApp } from '../context/AppContext';
import { POLICY_SECTIONS } from '../data/content';
import { t } from '../utils/format';

interface PolicyPageProps {
  type: 'privacy' | 'terms' | 'shipping-returns';
}

export function PolicyPage({ type }: PolicyPageProps) {
  const { locale } = useApp();
  const policy = POLICY_SECTIONS[type];

  return (
    <article className="max-w-[780px] mx-auto px-5 md:px-8 pt-24 pb-20 md:pt-28 animate-page-enter">
      <p className="text-xs font-medium text-[#8C6A24] mb-2">{t(policy.updatedAt, locale)}</p>
      <h1 className="font-editorial text-[clamp(2.2rem,4vw,3.3rem)] font-semibold text-[#0C141C] leading-tight">
        {t(policy.title, locale)}
      </h1>
      <p className="mt-3 text-[15px] text-[#565F67] leading-relaxed">
        {t(policy.subtitle, locale)}
      </p>

      <div className="mt-12 space-y-10 pt-10 border-t border-[#0C141C]/[0.08]">
        {policy.sections.map((section) => (
          <section key={section.heading.en}>
            <h2 className="text-lg font-semibold text-[#0C141C] mb-2.5">
              {t(section.heading, locale)}
            </h2>
            <p className="text-[15px] text-[#565F67] leading-[1.8]">
              {t(section.body, locale)}
            </p>
          </section>
        ))}
      </div>
    </article>
  );
}
