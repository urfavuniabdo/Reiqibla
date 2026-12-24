import { useState } from 'react';
import { X } from 'lucide-react';
import type { CmsCategory, CmsProduct } from '../../types/cms';
import type { CategorySlug } from '../../types/store';
import { slugify } from '../../services/cmsApi';
import { MediaListField } from './MediaListField';
import { ImageFrameFields } from './ImageFrameFields';
import { mediaListFrom } from '../../utils/media';
import { categoryFrame } from '../../utils/imageFrame';
import { categoryHeroDim, defaultCategoryHeroDim } from '../../utils/dimming';

interface CategoryEditorProps {
  initial?: CmsCategory;
  allProducts: CmsProduct[];
  nextSortOrder: number;
  isRtl: boolean;
  onSave: (category: CmsCategory) => Promise<void>;
  onCancel: () => void;
}

export function CategoryEditor({
  initial,
  allProducts,
  nextSortOrder,
  isRtl,
  onSave,
  onCancel,
}: CategoryEditorProps) {
  const [nameAr, setNameAr] = useState(initial?.name.ar ?? '');
  const [nameEn, setNameEn] = useState(initial?.name.en ?? '');
  const [slug, setSlug] = useState(initial?.slug ?? '');
  const [code, setCode] = useState(initial?.code ?? '');
  const [tone, setTone] = useState<CmsCategory['tone']>(initial?.tone ?? 'light');
  const [visible, setVisible] = useState(initial?.visible ?? true);
  const [heroMedia, setHeroMedia] = useState<string[]>(() =>
    mediaListFrom(
      initial?.heroImage ?? '/src/assets/images/category_watches_gallery_1797935635314.jpg',
      initial?.heroMedia
    )
  );
  const [secondaryMedia, setSecondaryMedia] = useState<string[]>(() =>
    mediaListFrom(initial?.secondaryImage, initial?.secondaryMedia)
  );
  const [eyebrowAr, setEyebrowAr] = useState(initial?.eyebrow.ar ?? '');
  const [eyebrowEn, setEyebrowEn] = useState(initial?.eyebrow.en ?? '');
  const [headlineAr, setHeadlineAr] = useState(initial?.headline.ar ?? '');
  const [headlineEn, setHeadlineEn] = useState(initial?.headline.en ?? '');
  const [descAr, setDescAr] = useState(initial?.description.ar ?? '');
  const [descEn, setDescEn] = useState(initial?.description.en ?? '');
  const [productSlugs, setProductSlugs] = useState<string[]>(initial?.productSlugs ?? []);
  const initialFrame = categoryFrame({
    heroObjectPosition: initial?.heroObjectPosition,
    heroFocusX: initial?.heroFocusX,
    heroFocusY: initial?.heroFocusY,
    heroZoom: initial?.heroZoom,
  });
  const [heroFocusX, setHeroFocusX] = useState(initialFrame.focusX ?? 50);
  const [heroFocusY, setHeroFocusY] = useState(initialFrame.focusY ?? 50);
  const [heroZoom, setHeroZoom] = useState(initialFrame.zoom ?? 1);
  const [heroDimOpacity, setHeroDimOpacity] = useState(() =>
    initial ? categoryHeroDim(initial) : defaultCategoryHeroDim('light')
  );
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const toggleProductSlug = (pSlug: string) => {
    setProductSlugs((prev) =>
      prev.includes(pSlug) ? prev.filter((s) => s !== pSlug) : [...prev, pSlug]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameAr.trim() || !nameEn.trim()) {
      setError(isRtl ? 'يرجى إدخال اسم الفئة بالعربية والإنجليزية.' : 'Please enter category name in Arabic and English.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const cleanSlug = (initial?.slug ?? slugify(slug || nameEn)) as CategorySlug;
      const cleanHeroMedia = heroMedia.map((item) => item.trim()).filter(Boolean);
      const cleanSecondaryMedia = secondaryMedia.map((item) => item.trim()).filter(Boolean);
      const next: CmsCategory = {
        id: (initial?.id ?? cleanSlug) as CategorySlug,
        slug: cleanSlug,
        code: code.trim() || `0${nextSortOrder + 1} · ${nameEn.trim()}`,
        tone,
        visible,
        sortOrder: initial?.sortOrder ?? nextSortOrder,
        heroImage: cleanHeroMedia[0] ?? '',
        heroMedia: cleanHeroMedia.length > 0 ? cleanHeroMedia : undefined,
        heroObjectPosition: initial?.heroObjectPosition ?? 'object-center',
        heroFocusX,
        heroFocusY,
        heroZoom,
        heroDimOpacity,
        secondaryImage: cleanSecondaryMedia[0],
        secondaryMedia: cleanSecondaryMedia.length ? cleanSecondaryMedia : undefined,
        name: { ar: nameAr.trim(), en: nameEn.trim() },
        eyebrow: { ar: eyebrowAr.trim(), en: eyebrowEn.trim() },
        headline: { ar: headlineAr.trim(), en: headlineEn.trim() },
        description: { ar: descAr.trim(), en: descEn.trim() },
        editorialChapter: initial?.editorialChapter,
        emptyState: initial?.emptyState,
        productSlugs,
      };
      await onSave(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : isRtl ? 'حدث خطأ أثناء الحفظ' : 'Failed to save category.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls =
    'w-full h-10 px-3 rounded-lg bg-white border border-[#0C141C]/15 text-sm text-[#0C141C] focus:outline-none focus:border-[#E0AC3E]';
  const areaCls =
    'w-full min-h-[76px] p-3 rounded-lg bg-white border border-[#0C141C]/15 text-sm text-[#0C141C] focus:outline-none focus:border-[#E0AC3E] resize-y';

  return (
    <div className="fixed inset-0 z-[60] bg-[#05090D]/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-3xl max-h-[92vh] bg-[#FFFFFF] rounded-2xl border border-[#0C141C]/10 shadow-2xl flex flex-col overflow-hidden"
      >
        <div className="px-6 py-4 bg-white border-b border-[#0C141C]/10 flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#0C141C]">
            {initial
              ? isRtl ? `تعديل الفئة: ${initial.name.ar}` : `Edit Category: ${initial.name.en}`
              : isRtl ? 'إضافة فئة جديدة' : 'Add Category'}
          </h2>
          <button type="button" onClick={onCancel} aria-label={isRtl ? 'إغلاق' : 'Close'} className="w-9 h-9 rounded-full hover:bg-[#0C141C]/[0.06] inline-flex items-center justify-center">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          {error && <div className="p-3 rounded-lg bg-[#9E2A2B]/10 text-xs font-medium text-[#9E2A2B]">{error}</div>}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">{isRtl ? 'اسم الفئة (عربي)' : 'Name (AR)'}</label>
              <input value={nameAr} onChange={(e) => setNameAr(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{isRtl ? 'اسم الفئة (إنجليزي)' : 'Name (EN)'}</label>
              <input dir="ltr" value={nameEn} onChange={(e) => setNameEn(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{isRtl ? 'الكود' : 'Code'}</label>
              <input dir="ltr" value={code} onChange={(e) => setCode(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{isRtl ? 'الرابط (Slug)' : 'Slug'}</label>
              <input dir="ltr" value={slug} disabled={Boolean(initial)} onChange={(e) => setSlug(e.target.value)} className={`${inputCls} disabled:opacity-60`} />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{isRtl ? 'الطابع اللوني' : 'Theme Tone'}</label>
              <select
                value={tone}
                onChange={(e) => {
                  const nextTone = e.target.value as CmsCategory['tone'];
                  // Follow the new tone's default dimming while the slider is still untouched.
                  if (heroDimOpacity === defaultCategoryHeroDim(tone)) {
                    setHeroDimOpacity(defaultCategoryHeroDim(nextTone));
                  }
                  setTone(nextTone);
                }}
                className={inputCls}
              >
                <option value="light">{isRtl ? 'فاتح (Alabaster)' : 'Light'}</option>
                <option value="dark">{isRtl ? 'داكن (Obsidian)' : 'Dark'}</option>
                <option value="sand">{isRtl ? 'رملي دافئ (Sand)' : 'Sand'}</option>
              </select>
            </div>
            <div className="flex items-end pb-2">
              <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input type="checkbox" checked={visible} onChange={(e) => setVisible(e.target.checked)} className="w-4 h-4 accent-[#0C141C]" />
                <span>{isRtl ? 'ظاهرة في المتجر' : 'Visible'}</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input placeholder={isRtl ? 'عنوان علوي (عربي)' : 'Eyebrow AR'} value={eyebrowAr} onChange={(e) => setEyebrowAr(e.target.value)} className={inputCls} />
            <input dir="ltr" placeholder="Eyebrow EN" value={eyebrowEn} onChange={(e) => setEyebrowEn(e.target.value)} className={inputCls} />
            <input placeholder={isRtl ? 'العنوان الرئيسي (عربي)' : 'Headline AR'} value={headlineAr} onChange={(e) => setHeadlineAr(e.target.value)} className={inputCls} />
            <input dir="ltr" placeholder="Headline EN" value={headlineEn} onChange={(e) => setHeadlineEn(e.target.value)} className={inputCls} />
            <textarea placeholder={isRtl ? 'الوصف (عربي)' : 'Description AR'} value={descAr} onChange={(e) => setDescAr(e.target.value)} className={areaCls} />
            <textarea dir="ltr" placeholder="Description EN" value={descEn} onChange={(e) => setDescEn(e.target.value)} className={areaCls} />
          </div>

          <MediaListField
            label={isRtl ? 'صور وفيديوهات الفئة الرئيسية' : 'Category Hero Images & Videos'}
            values={heroMedia}
            onChange={setHeroMedia}
            isRtl={isRtl}
            category="hero"
          />
          <ImageFrameFields
            isRtl={isRtl}
            focusX={heroFocusX}
            focusY={heroFocusY}
            zoom={heroZoom}
            dimOpacity={heroDimOpacity}
            onFocusXChange={setHeroFocusX}
            onFocusYChange={setHeroFocusY}
            onZoomChange={setHeroZoom}
            onDimChange={setHeroDimOpacity}
            onReset={() => {
              setHeroFocusX(50);
              setHeroFocusY(50);
              setHeroZoom(1);
              setHeroDimOpacity(defaultCategoryHeroDim(tone));
            }}
          />
          <MediaListField
            label={isRtl ? 'صور وفيديوهات العرض داخل الفئة (اختياري)' : 'Category showcase images & videos (optional)'}
            values={secondaryMedia}
            onChange={setSecondaryMedia}
            isRtl={isRtl}
          />

          <div className="p-4 rounded-xl bg-white border border-[#0C141C]/10 space-y-2">
            <p className="text-xs font-semibold text-[#0C141C]">
              {isRtl ? 'المنتجات التابعة لهذه الفئة' : 'Assigned Products'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              {allProducts.map((p) => (
                <label key={p.id} className="inline-flex items-center gap-2 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productSlugs.includes(p.slug)}
                    onChange={() => toggleProductSlug(p.slug)}
                    className="w-4 h-4 accent-[#E0AC3E]"
                  />
                  <span>{isRtl ? p.name.ar : p.name.en}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-white border-t border-[#0C141C]/10 flex items-center justify-end gap-3">
          <button type="button" onClick={onCancel} className="h-10 px-5 rounded-full border border-[#0C141C]/15 text-sm font-medium">
            {isRtl ? 'إلغاء' : 'Cancel'}
          </button>
          <button type="submit" disabled={submitting} className="h-10 px-7 rounded-full bg-[#E0AC3E] text-[#05090D] text-sm font-semibold hover:bg-[#E3B657] disabled:opacity-50">
            {submitting ? (isRtl ? 'جاري الحفظ...' : 'Saving...') : isRtl ? 'حفظ الفئة' : 'Save Category'}
          </button>
        </div>
      </form>
    </div>
  );
}
