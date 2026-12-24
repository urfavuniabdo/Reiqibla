import { useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import type { CmsProduct, CmsState } from '../../types/cms';
import { useApp } from '../../context/AppContext';
import { useCms } from '../../context/CmsContext';
import { MediaThumb } from '../MediaThumb';
import { DimControl } from './DimControl';
import { getAboutMedia } from '../../data/aboutMedia';
import { PRODUCT_STORIES } from '../../data/productStories';
import { firstImageUrl, mediaListFrom } from '../../utils/media';
import { t } from '../../utils/format';
import {
  DEFAULT_ABOUT_HERO_DIM,
  categoryHeroDim,
  chapterDim,
  clampDim,
  productHeroDim,
  sectionDim,
} from '../../utils/dimming';

const PAGE_LABELS: Record<string, { ar: string; en: string }> = {
  home: { ar: 'الرئيسية', en: 'Home' },
  watches: { ar: 'الساعات', en: 'Watches' },
  'tasbih-rings': { ar: 'خواتم التسبيح', en: 'Tasbih Rings' },
  'other-accessories': { ar: 'مستلزمات أخرى', en: 'Other Accessories' },
  ecosystem: { ar: 'المنظومة', en: 'Ecosystem' },
  about: { ar: 'عن iQibla', en: 'About' },
};

const LAYOUT_LABELS: Record<string, { ar: string; en: string }> = {
  'hero-dark': { ar: 'هيرو كامل', en: 'Full-bleed hero' },
  'ambient-band': { ar: 'خلفية كاملة', en: 'Ambient band' },
  'cta-banner': { ar: 'بانر CTA', en: 'CTA banner' },
  'split-showcase': { ar: 'نص وصورة', en: 'Split showcase' },
  'promo-grid-item': { ar: 'بطاقة عرض', en: 'Promo card' },
  'editorial-text': { ar: 'نص فقط', en: 'Text only' },
};

function productHeroTone(product: CmsProduct): 'dark' | 'light' {
  return PRODUCT_STORIES[product.slug]?.heroTone ?? (product.category === 'qwatch' ? 'light' : 'dark');
}

interface DimRowProps {
  isRtl: boolean;
  label: string;
  sublabel?: string;
  media?: string;
  value: number;
  modified?: boolean;
  onChange: (value: number) => void;
  onReset?: () => void;
}

function DimRow({ isRtl, label, sublabel, media, value, modified, onChange, onReset }: DimRowProps) {
  const percent = clampDim(value);
  return (
    <div className="p-4 rounded-2xl bg-white border border-[#0C141C]/[0.08] flex flex-col sm:flex-row sm:items-center gap-4">
      <div className="relative w-full sm:w-28 h-20 rounded-xl overflow-hidden bg-[#F2F2F2] shrink-0">
        {media ? (
          <MediaThumb src={media} alt={label} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[11px] text-[#6E6A66]">
            {isRtl ? 'بدون وسائط' : 'No media'}
          </div>
        )}
        {percent > 0 && (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[#05090D] pointer-events-none"
            style={{ opacity: percent / 100 }}
          />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-[#0C141C] truncate">{label}</p>
        {sublabel && <p className="text-[11px] text-[#6E6A66] mt-0.5 truncate">{sublabel}</p>}
        {modified && onReset && (
          <button
            type="button"
            onClick={onReset}
            className="mt-1.5 text-[11px] font-medium text-[#A9761C] hover:underline inline-flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            <span>{isRtl ? 'رجوع للقيمة المحفوظة' : 'Revert'}</span>
          </button>
        )}
      </div>
      <div className="w-full sm:w-64 shrink-0">
        <DimControl isRtl={isRtl} value={percent} onChange={onChange} compact />
      </div>
    </div>
  );
}

/**
 * Central dimming settings: every image/video/section on the storefront can be darkened
 * from 0% (clear) to 100% (solid black). Changes apply after pressing Save.
 */
export function DimmingEditor({ isRtl }: { isRtl: boolean }) {
  const { locale, showToast } = useApp();
  const { cms, saveAll, saving } = useCms();
  const [drafts, setDrafts] = useState<Record<string, number>>({});

  const valueOf = (key: string, fallback: number) =>
    drafts[key] !== undefined ? drafts[key] : clampDim(fallback);
  const setValue = (key: string, value: number) =>
    setDrafts((prev) => ({ ...prev, [key]: clampDim(value) }));
  const resetValue = (key: string) =>
    setDrafts((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });

  const aboutMedia = getAboutMedia(cms.siteTexts.aboutMedia);
  const aboutHeroKey = 'about-hero';
  const aboutHeroDim = valueOf(aboutHeroKey, clampDim(cms.siteTexts.aboutHeroDimOpacity, DEFAULT_ABOUT_HERO_DIM));

  const sections = [...cms.sections]
    .filter((section) => section.layout !== 'editorial-text')
    .sort((a, b) => {
      const pageOrder = Object.keys(PAGE_LABELS);
      const pageDiff = pageOrder.indexOf(a.pageKey) - pageOrder.indexOf(b.pageKey);
      return pageDiff !== 0 ? pageDiff : a.sortOrder - b.sortOrder;
    });

  const categories = [...cms.categories].sort((a, b) => a.sortOrder - b.sortOrder);
  const products = [...cms.products].sort((a, b) => a.sortOrder - b.sortOrder);
  const modifiedCount = Object.keys(drafts).length;

  const handleSave = async () => {
    // Materialize story chapters only for products whose chapter dimming was changed.
    const buildChapters = (product: CmsProduct) => {
      const base = product.experienceChapters ?? PRODUCT_STORIES[product.slug]?.chapters ?? [];
      if (base.length === 0) return product.experienceChapters;
      const touched = base.some((chapter, index) => drafts[`chapter:${product.id}:${index}:${chapter.id}`] !== undefined);
      if (!product.experienceChapters && !touched) return undefined;
      return base.map((chapter, index) => {
        const key = `chapter:${product.id}:${index}:${chapter.id}`;
        const draft = drafts[key];
        return draft === undefined ? chapter : { ...chapter, dimOpacity: clampDim(draft) };
      });
    };

    const next: CmsState = {
      ...cms,
      siteTexts: {
        ...cms.siteTexts,
        aboutHeroDimOpacity: aboutHeroDim,
      },
      sections: cms.sections.map((section) => ({
        ...section,
        dimOpacity: valueOf(`section:${section.id}`, sectionDim(section)),
      })),
      categories: cms.categories.map((category) => ({
        ...category,
        heroDimOpacity: valueOf(`category:${category.id}`, categoryHeroDim(category)),
      })),
      products: cms.products.map((product) => ({
        ...product,
        heroDimOpacity: valueOf(`product:${product.id}`, productHeroDim(product, productHeroTone(product))),
        experienceChapters: buildChapters(product),
      })),
    };

    try {
      await saveAll(next);
      setDrafts({});
      showToast(isRtl ? 'تم حفظ إعدادات التعتيم وتطبيقها على الموقع' : 'Dimming settings saved and applied');
    } catch (err) {
      showToast(err instanceof Error ? err.message : isRtl ? 'فشل حفظ إعدادات التعتيم' : 'Failed to save dimming settings');
    }
  };

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-2xl bg-white border border-[#0C141C]/[0.08] flex flex-col md:flex-row md:items-center gap-4">
        <div className="flex-1 space-y-1">
          <h2 className="text-sm font-semibold text-[#0C141C]">
            {isRtl ? 'التحكم في درجة تعتيم الصور والفيديوهات والسيكشنات' : 'Image, video and section dimming'}
          </h2>
          <p className="text-xs text-[#6E6A66] leading-relaxed">
            {isRtl
              ? 'كل شريط يتحكم في طبقة تعتيم سوداء فوق الصورة أو الفيديو أو السيكشن: 0% = بدون تعتيم، 100% = تعتيم كامل (أسود). الصورة المصغرة تعرض النتيجة مباشرة. اضغط حفظ لتطبيق التغييرات على الموقع.'
              : 'Each slider controls a black dimming layer over the image, video or section: 0% = clear, 100% = solid black. The thumbnail previews the result. Press Save to apply changes to the storefront.'}
          </p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="h-10 px-5 rounded-full bg-[#E0AC3E] text-[#05090D] text-xs font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-50 shrink-0"
        >
          <Save className="w-3.5 h-3.5" aria-hidden="true" />
          <span>
            {saving
              ? isRtl ? 'جاري الحفظ...' : 'Saving...'
              : modifiedCount > 0
                ? isRtl ? `حفظ التعتيم (${modifiedCount})` : `Save dimming (${modifiedCount})`
                : isRtl ? 'حفظ التعتيم' : 'Save dimming'}
          </span>
        </button>
      </div>

      <section className="space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A9761C]">
          {isRtl ? 'السيكشنات' : 'Sections'}
        </h3>
        {sections.length === 0 ? (
          <p className="text-xs text-[#6E6A66]">{isRtl ? 'لا توجد سيكشنات.' : 'No sections.'}</p>
        ) : (
          sections.map((section) => {
            const key = `section:${section.id}`;
            const page = PAGE_LABELS[section.pageKey];
            const layout = LAYOUT_LABELS[section.layout];
            const media = firstImageUrl(mediaListFrom(section.image, section.media), section.image ?? '');
            return (
              <DimRow
                key={key}
                isRtl={isRtl}
                label={t(section.headline, locale) || section.id}
                sublabel={`${isRtl ? page?.ar ?? section.pageKey : page?.en ?? section.pageKey} · ${isRtl ? layout?.ar ?? section.layout : layout?.en ?? section.layout}${section.visible ? '' : isRtl ? ' · مخفي' : ' · hidden'}`}
                media={media}
                value={valueOf(key, sectionDim(section))}
                modified={drafts[key] !== undefined}
                onChange={(value) => setValue(key, value)}
                onReset={() => resetValue(key)}
              />
            );
          })
        )}
      </section>

      <section className="space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A9761C]">
          {isRtl ? 'خلفيات الفئات' : 'Category heroes'}
        </h3>
        {categories.map((category) => {
          const key = `category:${category.id}`;
          return (
            <DimRow
              key={key}
              isRtl={isRtl}
              label={t(category.name, locale)}
              sublabel={isRtl ? `هيرو الفئة · ${category.tone}` : `Category hero · ${category.tone}`}
              media={firstImageUrl(mediaListFrom(category.heroImage, category.heroMedia), category.heroImage)}
              value={valueOf(key, categoryHeroDim(category))}
              modified={drafts[key] !== undefined}
              onChange={(value) => setValue(key, value)}
              onReset={() => resetValue(key)}
            />
          );
        })}
      </section>

      <section className="space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A9761C]">
          {isRtl ? 'المنتجات (الهيرو وفصول القصة)' : 'Products (hero and story chapters)'}
        </h3>
        {products.map((product) => {
          const heroKey = `product:${product.id}`;
          const heroMedia = product.gallery[0]?.src || product.variants[0]?.image || PRODUCT_STORIES[product.slug]?.heroImage || '';
          const chapters = product.experienceChapters ?? PRODUCT_STORIES[product.slug]?.chapters ?? [];
          return (
            <div key={product.id} className="space-y-3">
              <DimRow
                isRtl={isRtl}
                label={`${t(product.name, locale)} — ${isRtl ? 'الهيرو' : 'Hero'}`}
                sublabel={isRtl ? 'صورة/فيديو الهيرو الرئيسي' : 'Main hero image/video'}
                media={heroMedia}
                value={valueOf(heroKey, productHeroDim(product, productHeroTone(product)))}
                modified={drafts[heroKey] !== undefined}
                onChange={(value) => setValue(heroKey, value)}
                onReset={() => resetValue(heroKey)}
              />
              {chapters.map((chapter, index) => {
                const key = `chapter:${product.id}:${index}:${chapter.id}`;
                return (
                  <DimRow
                    key={key}
                    isRtl={isRtl}
                    label={`${t(chapter.title, locale) || chapter.id}`}
                    sublabel={`${t(product.name, locale)} · ${isRtl ? `فصل ${index + 1}` : `Chapter ${index + 1}`} · ${chapter.layout}`}
                    media={chapter.image}
                    value={valueOf(key, chapterDim(chapter))}
                    modified={drafts[key] !== undefined}
                    onChange={(value) => setValue(key, value)}
                    onReset={() => resetValue(key)}
                  />
                );
              })}
            </div>
          );
        })}
      </section>

      <section className="space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A9761C]">
          {isRtl ? 'صفحات أخرى' : 'Other pages'}
        </h3>
        <DimRow
          isRtl={isRtl}
          label={isRtl ? 'خلفية صفحة عن iQibla' : 'About page hero'}
          sublabel={isRtl ? 'صورة/فيديو هيرو صفحة عن iQibla' : 'About page hero image/video'}
          media={firstImageUrl(aboutMedia.hero, aboutMedia.hero[0] ?? '')}
          value={aboutHeroDim}
          modified={drafts[aboutHeroKey] !== undefined}
          onChange={(value) => setValue(aboutHeroKey, value)}
          onReset={() => resetValue(aboutHeroKey)}
        />
      </section>
    </div>
  );
}
