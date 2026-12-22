import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useCms } from '../context/CmsContext';
import { GENERAL_FAQS } from '../data/content';
import { filterAndSortProducts } from '../utils/commerce';
import { t } from '../utils/format';
import { ProductCard } from '../components/ProductCard';

interface SearchPageProps {
  initialQuery?: string;
}

export function SearchPage({ initialQuery = '' }: SearchPageProps) {
  const { locale, ui } = useApp();
  const { visibleProducts } = useCms();
  const [query, setQuery] = useState(initialQuery);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  const productMatches = filterAndSortProducts(visibleProducts, { query });
  const faqMatches = query.trim()
    ? GENERAL_FAQS.filter((faq) => {
        const hay = `${faq.question.ar} ${faq.question.en} ${faq.answer.ar} ${faq.answer.en}`.toLowerCase();
        return hay.includes(query.trim().toLowerCase());
      })
    : [];

  return (
    <div className="max-w-[1160px] mx-auto px-5 md:px-8 pt-24 pb-20 md:pt-28 animate-page-enter">
      <div className="max-w-2xl mx-auto text-center mb-10">
        <p className="text-xs font-medium text-[#A9761C] mb-2">{ui.search.kicker}</p>
        <h1 className="font-editorial text-[clamp(2rem,3.6vw,3rem)] font-semibold text-[#0C141C]">
          {ui.search.title}
        </h1>
        <div className="relative mt-6">
          <Search
            className="w-5 h-5 text-[#A9761C] absolute top-1/2 -translate-y-1/2 start-4 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={ui.search.placeholder}
            className="w-full h-12 ps-12 pe-5 rounded-full bg-white border border-[#0C141C]/[0.14] text-sm focus:outline-none focus:border-[#E0AC3E]"
          />
        </div>
      </div>

      {productMatches.length === 0 && faqMatches.length === 0 ? (
        <p className="py-16 text-center text-sm text-[#6E6A66]">{ui.search.noResults}</p>
      ) : (
        <div className="space-y-14">
          {productMatches.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold text-[#0C141C] mb-6">
                {ui.search.productsHeading}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                {productMatches.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          )}

          {faqMatches.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold text-[#0C141C] mb-5">
                {ui.search.faqsHeading}
              </h2>
              <div className="divide-y divide-[#0C141C]/[0.08] border-y border-[#0C141C]/[0.08]">
                {faqMatches.map((faq) => (
                  <div key={faq.id} className="py-5">
                    <h3 className="text-[15px] font-semibold text-[#0C141C]">
                      {t(faq.question, locale)}
                    </h3>
                    <p className="text-sm text-[#6E6A66] mt-1.5 leading-relaxed">
                      {t(faq.answer, locale)}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
