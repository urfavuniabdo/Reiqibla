import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Search, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useCms } from '../context/CmsContext';
import { filterAndSortProducts } from '../utils/commerce';
import { formatCurrency, t } from '../utils/format';
import { SmartImage } from './SmartImage';

export function SearchOverlay() {
  const { locale, isRtl, ui, searchOpen, setSearchOpen, navigate } = useApp();
  const { visibleProducts } = useCms();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const DirArrow = isRtl ? ArrowLeft : ArrowRight;

  useEffect(() => {
    if (searchOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      setQuery('');
    }
  }, [searchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSearchOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [searchOpen, setSearchOpen]);

  if (!searchOpen) return null;

  const matches = filterAndSortProducts(visibleProducts, { query }).slice(0, 4);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({ name: 'search', query: query.trim() });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0C141C]/45 backdrop-blur-xs flex items-start justify-center pt-16 px-4"
      role="dialog"
      aria-modal="true"
      aria-label={ui.nav.search}
      onClick={() => setSearchOpen(false)}
    >
      <div
        className="w-full max-w-2xl bg-[#FAF9F6] rounded-[24px] p-6 md:p-8 shadow-[0_28px_80px_rgba(12,20,28,0.22)] animate-menu-drop"
        onClick={(e) => e.stopPropagation()}
      >
        <form onSubmit={handleSubmit} className="flex items-center gap-3 pb-4 border-b border-[#0C141C]/15">
          <Search className="w-5 h-5 text-[#8C6A24] shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={ui.search.placeholder}
            aria-label={ui.search.placeholder}
            className="w-full bg-transparent text-lg text-[#0C141C] placeholder:text-[#6E767E] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label={ui.nav.close}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#565F67] hover:bg-[#0C141C]/[0.06]"
          >
            <X className="w-5 h-5" />
          </button>
        </form>

        <div className="mt-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-medium text-[#6E767E]">{ui.search.productsHeading}</span>
            {query.trim() && (
              <button
                type="button"
                onClick={handleSubmit}
                className="text-xs font-medium text-[#8C6A24] inline-flex items-center gap-1 hover:underline"
              >
                <span>{ui.nav.megaViewAll}</span>
                <DirArrow className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {matches.length === 0 ? (
            <p className="py-6 text-sm text-[#565F67] text-center">{ui.search.noResults}</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {matches.map((product) => {
                const firstVariant = product.variants[0];
                return (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() =>
                      navigate(product.storyRoute ?? { name: 'product', slug: product.slug })
                    }
                    className="flex items-center gap-3.5 p-2.5 rounded-2xl bg-white border border-[#0C141C]/[0.06] hover:border-[#C89E46]/50 text-start transition-colors"
                  >
                    <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0">
                      <SmartImage
                        src={firstVariant.image}
                        alt={t(product.name, locale)}
                        tintClass={firstVariant.tintClass}
                        tone="dark"
                        className="w-full h-full"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0C141C] truncate">
                        {t(product.name, locale)}
                      </p>
                      <p className="text-xs text-[#565F67] tabular-nums mt-0.5">
                        {formatCurrency(firstVariant.priceEgp, locale)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
