import { useRef, useState } from 'react';
import { Plus, Trash2, Upload, X } from 'lucide-react';
import type { CmsProduct } from '../../types/cms';
import type { AvailabilityStatus, ProductCategory, ProductFaqItem, ProductExperienceChapter, ProductFeatureStory, ProductSpecItem, ProductVariant, SpecCategoryGroup } from '../../types/store';
import { slugify } from '../../services/cmsApi';
import { useCms } from '../../context/CmsContext';
import { MediaPickerField, MEDIA_ACCEPT_IMAGES, MEDIA_ACCEPT_VIDEOS } from './MediaPickerField';
import { PRODUCT_STORIES } from '../../data/productStories';
import { ExperienceChaptersEditor } from './ExperienceChaptersEditor';
import { SpecGroupsEditor } from './SpecGroupsEditor';
import { DimControl } from './DimControl';
import { defaultProductHeroDim, productHeroDim } from '../../utils/dimming';

interface ProductEditorProps {
  initial?: CmsProduct;
  nextSortOrder: number;
  isRtl: boolean;
  onSave: (product: CmsProduct) => Promise<void>;
  onCancel: () => void;
}

const DEFAULT_VARIANT = (): ProductVariant => ({
  id: `var-${Date.now()}-${Math.floor(Math.random() * 100)}`,
  sku: 'IQB-NEW-01',
  colorName: { ar: 'أسود', en: 'Obsidian' },
  colorHex: '#191919',
  priceEgp: 1500,
  image: '/src/assets/images/concept_hero_monolith_1797930258001.jpg',
  imageStyle: 'editorial',
  availability: 'in-stock',
});

export function ProductEditor({
  initial,
  nextSortOrder,
  isRtl,
  onSave,
  onCancel,
}: ProductEditorProps) {
  const [nameAr, setNameAr] = useState(initial?.name.ar ?? '');
  const [nameEn, setNameEn] = useState(initial?.name.en ?? '');
  const [slug, setSlug] = useState(initial?.slug ?? '');
  const [code, setCode] = useState(initial?.code ?? '');
  const [category, setCategory] = useState<ProductCategory>(initial?.category ?? 'qwatch');
  const [price, setPrice] = useState(initial?.variants[0]?.priceEgp ?? 1500);
  const [featured, setFeatured] = useState(initial?.featured ?? false);
  const [visible, setVisible] = useState(initial?.visible ?? true);
  const [badgeAr, setBadgeAr] = useState(initial?.badge?.ar ?? '');
  const [badgeEn, setBadgeEn] = useState(initial?.badge?.en ?? '');
  const [taglineAr, setTaglineAr] = useState(initial?.tagline.ar ?? '');
  const [taglineEn, setTaglineEn] = useState(initial?.tagline.en ?? '');
  const [shortDescAr, setShortDescAr] = useState(initial?.shortDescription.ar ?? '');
  const [shortDescEn, setShortDescEn] = useState(initial?.shortDescription.en ?? '');
  const [editorialAr, setEditorialAr] = useState(initial?.editorialIntro.ar ?? '');
  const [editorialEn, setEditorialEn] = useState(initial?.editorialIntro.en ?? '');
  const [variants, setVariants] = useState<ProductVariant[]>(
    initial?.variants.length ? initial.variants.map((v) => ({ ...v })) : [DEFAULT_VARIANT()]
  );
  const [highlights, setHighlights] = useState(
    initial?.highlights.length
      ? initial.highlights.map((h) => ({ ...h }))
      : [{ label: { ar: 'الشاشة', en: 'Display' }, value: { ar: 'AMOLED', en: 'AMOLED' } }]
  );
  const [featureStories, setFeatureStories] = useState<ProductFeatureStory[]>(
    initial?.featureStories.map((f) => ({ ...f })) ?? []
  );
  const baseStory = initial ? PRODUCT_STORIES[initial.slug] : undefined;
  const hasChapterEditor = Boolean(baseStory || initial?.experienceChapters);
  const heroTone: 'dark' | 'light' = baseStory?.heroTone ?? (category === 'qwatch' ? 'light' : 'dark');
  const [heroDimOpacity, setHeroDimOpacity] = useState(() =>
    initial ? productHeroDim(initial, heroTone) : defaultProductHeroDim(heroTone)
  );
  const [experienceChapters, setExperienceChapters] = useState<ProductExperienceChapter[]>(
    initial?.experienceChapters ?? baseStory?.chapters ?? []
  );
  const [closingTitle, setClosingTitle] = useState(initial?.experienceClosingTitle ?? baseStory?.closingTitle ?? { ar: '', en: '' });
  const [closingBody, setClosingBody] = useState(initial?.experienceClosingBody ?? baseStory?.closingBody ?? { ar: '', en: '' });
  const [specs, setSpecs] = useState<ProductSpecItem[]>(
    initial?.specs.length
      ? initial.specs.map((s) => ({ ...s }))
      : [{ label: { ar: 'الموديل', en: 'Model' }, value: { ar: '', en: '' } }]
  );
  const [specGroups, setSpecGroups] = useState<SpecCategoryGroup[] | undefined>(initial?.specGroups);
  const [inTheBox, setInTheBox] = useState(
    initial?.inTheBox.length ? initial.inTheBox.map((b) => ({ ...b })) : [{ ar: '', en: '' }]
  );
  const [inTheBoxImage, setInTheBoxImage] = useState(initial?.inTheBoxImage ?? '');
  const [faqs, setFaqs] = useState<ProductFaqItem[]>(
    initial?.faqs.map((f) => ({ ...f })) ?? []
  );
  const [gallery, setGallery] = useState(
    initial?.gallery.length
      ? initial.gallery.map((g) => ({ ...g }))
      : [{ src: '/src/assets/images/concept_hero_monolith_1797930258001.jpg', alt: { ar: '', en: '' }, style: 'editorial' as const }]
  );
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const { uploadMediaFile } = useCms();
  const galleryMultiInputRef = useRef<HTMLInputElement>(null);
  const [galleryUploading, setGalleryUploading] = useState(false);
  const [galleryError, setGalleryError] = useState<string | null>(null);

  const handleGalleryMultiUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setGalleryError(null);
    setGalleryUploading(true);
    const added: Array<{ src: string; alt: { ar: string; en: string }; style: 'editorial' }> = [];
    const errors: string[] = [];
    try {
      const mediaCategory = category === 'qwatch' ? 'watch' : category === 'zikr-ring' ? 'ring' : 'accessory';
      for (const file of files) {
        try {
          const uploaded = await uploadMediaFile(file, file.name.replace(/\.[^/.]+$/, ''), mediaCategory);
          added.push({ src: uploaded.url, alt: { ar: '', en: '' }, style: 'editorial' });
        } catch (err) {
          errors.push(`${file.name}: ${err instanceof Error ? err.message : isRtl ? 'فشل الرفع' : 'Upload failed'}`);
        }
      }
      if (added.length > 0) setGallery((prev) => [...prev, ...added]);
      if (errors.length > 0) setGalleryError(errors.join(' | '));
    } finally {
      setGalleryUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameAr.trim() || !nameEn.trim()) {
      setError(isRtl ? 'يرجى إدخال اسم المنتج بالعربية والإنجليزية.' : 'Please enter product name in both Arabic and English.');
      return;
    }
    const cleanSlug = slugify(slug || nameEn);
    if (!Number.isFinite(price) || price < 0) {
      setError(isRtl ? 'أدخل سعرًا صحيحًا للمنتج.' : 'Enter a valid product price.');
      return;
    }
    const cleanVariants = variants.filter((v) => v.sku.trim()).map((v) => ({ ...v, priceEgp: price }));
    if (cleanVariants.length === 0) {
      setError(isRtl ? 'يجب إضافة لون/إصدار واحد على الأقل.' : 'Add at least one color variant.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const next: CmsProduct = {
        id: initial?.id ?? cleanSlug,
        slug: cleanSlug,
        category,
        featured,
        visible,
        sortOrder: initial?.sortOrder ?? nextSortOrder,
        code: code.trim() || `01 · ${nameEn.trim()}`,
        storyRoute: initial?.storyRoute ?? { name: 'product', slug: cleanSlug },
        name: { ar: nameAr.trim(), en: nameEn.trim() },
        tagline: { ar: taglineAr.trim() || nameAr.trim(), en: taglineEn.trim() || nameEn.trim() },
        shortDescription: { ar: shortDescAr.trim(), en: shortDescEn.trim() },
        editorialIntro: { ar: editorialAr.trim(), en: editorialEn.trim() },
        badge: badgeAr.trim() || badgeEn.trim() ? { ar: badgeAr.trim(), en: badgeEn.trim() } : undefined,
        variants: cleanVariants,
        gallery: gallery.filter((g) => g.src.trim()),
        highlights: highlights.filter((h) => h.label.ar.trim() || h.label.en.trim()),
        featureStories,
        experienceChapters: hasChapterEditor ? experienceChapters : initial?.experienceChapters,
        experienceClosingTitle: hasChapterEditor ? closingTitle : initial?.experienceClosingTitle,
        experienceClosingBody: hasChapterEditor ? closingBody : initial?.experienceClosingBody,
        specs: (specGroups ? specGroups.flatMap((group) => group.items) : specs).filter((s) => s.label.ar.trim() || s.label.en.trim()),
        specGroups,
        inTheBox: inTheBox.filter((b) => b.ar.trim() || b.en.trim()),
        inTheBoxImage: inTheBoxImage.trim() || undefined,
        heroDimOpacity,
        compatibleAccessoryIds: initial?.compatibleAccessoryIds ?? [],
        relatedProductIds: initial?.relatedProductIds ?? [],
        faqs: faqs.filter((f) => f.question.ar.trim() || f.question.en.trim()),
        comparisonData: initial?.comparisonData,
      };
      await onSave(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : isRtl ? 'حدث خطأ أثناء الحفظ' : 'Failed to save product.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls =
    'w-full h-10 px-3 rounded-lg bg-white border border-[#0C141C]/15 text-sm text-[#0C141C] focus:outline-none focus:border-[#E0AC3E]';
  const areaCls =
    'w-full min-h-[82px] p-3 rounded-lg bg-white border border-[#0C141C]/15 text-sm text-[#0C141C] focus:outline-none focus:border-[#E0AC3E] resize-y';

  return (
    <div className="fixed inset-0 z-[60] bg-[#05090D]/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-4xl max-h-[92vh] bg-[#FFFFFF] rounded-2xl border border-[#0C141C]/10 shadow-2xl flex flex-col overflow-hidden"
      >
        <div className="px-6 py-4 bg-white border-b border-[#0C141C]/10 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#0C141C]">
              {initial
                ? isRtl ? `تعديل المنتج: ${initial.name.ar}` : `Edit Product: ${initial.name.en}`
                : isRtl ? 'إضافة منتج جديد' : 'Add New Product'}
            </h2>
            <p className="text-xs text-[#6E6A66] mt-0.5">
              {isRtl
                ? 'أدخل كل تفاصيل المنتج بالعربية والإنجليزية والألوان والصور والمواصفات.'
                : 'Configure bilingual details, colors, pricing, images, stories, specs, and FAQs.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label={isRtl ? 'إغلاق' : 'Close'}
            className="w-9 h-9 rounded-full hover:bg-[#0C141C]/[0.06] inline-flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-8">
          {error && (
            <div className="p-3 rounded-lg bg-[#9E2A2B]/10 border border-[#9E2A2B]/25 text-xs font-medium text-[#9E2A2B]">
              {error}
            </div>
          )}

          {/* Core Identity */}
          <section className="space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A9761C]">
              {isRtl ? '01 · المعلومات الأساسية' : '01 · Core Details'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">{isRtl ? 'اسم المنتج (عربي)' : 'Product Name (AR)'}</label>
                <input value={nameAr} onChange={(e) => setNameAr(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">{isRtl ? 'اسم المنتج (إنجليزي)' : 'Product Name (EN)'}</label>
                <input dir="ltr" value={nameEn} onChange={(e) => setNameEn(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">{isRtl ? 'الرابط المختصر (Slug)' : 'URL Slug'}</label>
                <input dir="ltr" value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="qwatch-s7-pro" className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">{isRtl ? 'الكود الظاهر أعلى المنتج' : 'Display Code'}</label>
                <input dir="ltr" value={code} onChange={(e) => setCode(e.target.value)} placeholder="03 · Qwatch S7" className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">{isRtl ? 'الفئة' : 'Category'}</label>
                <select value={category} onChange={(e) => setCategory(e.target.value as ProductCategory)} className={inputCls}>
                  <option value="qwatch">{isRtl ? 'الساعات (Watches)' : 'Watches'}</option>
                  <option value="zikr-ring">{isRtl ? 'خواتم التسبيح (Tasbih Rings)' : 'Tasbih Rings'}</option>
                  <option value="accessory">{isRtl ? 'مستلزمات أخرى (Other Accessories)' : 'Other Accessories'}</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">{isRtl ? 'سعر المنتج لكل الألوان (ج.م)' : 'Price for all colors (EGP)'}</label>
                <input type="number" min={0} value={price} onChange={(e) => setPrice(Number(e.target.value))} className={inputCls} />
              </div>
              <div className="flex items-end gap-6 pb-2">
                <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                  <input type="checkbox" checked={visible} onChange={(e) => setVisible(e.target.checked)} className="w-4 h-4 accent-[#0C141C]" />
                  <span>{isRtl ? 'ظاهر في المتجر' : 'Visible'}</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                  <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="w-4 h-4 accent-[#E0AC3E]" />
                  <span>{isRtl ? 'منتج مميز' : 'Featured'}</span>
                </label>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">{isRtl ? 'شارة صغيرة (عربي)' : 'Badge (AR)'}</label>
                <input value={badgeAr} onChange={(e) => setBadgeAr(e.target.value)} placeholder="جديد" className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">{isRtl ? 'شارة صغيرة (إنجليزي)' : 'Badge (EN)'}</label>
                <input dir="ltr" value={badgeEn} onChange={(e) => setBadgeEn(e.target.value)} placeholder="New" className={inputCls} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">{isRtl ? 'الجملة الرئيسية (عربي)' : 'Tagline (AR)'}</label>
                <input value={taglineAr} onChange={(e) => setTaglineAr(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">{isRtl ? 'الجملة الرئيسية (إنجليزي)' : 'Tagline (EN)'}</label>
                <input dir="ltr" value={taglineEn} onChange={(e) => setTaglineEn(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">{isRtl ? 'وصف مختصر (عربي)' : 'Short Description (AR)'}</label>
                <textarea value={shortDescAr} onChange={(e) => setShortDescAr(e.target.value)} className={areaCls} />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">{isRtl ? 'وصف مختصر (إنجليزي)' : 'Short Description (EN)'}</label>
                <textarea dir="ltr" value={shortDescEn} onChange={(e) => setShortDescEn(e.target.value)} className={areaCls} />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">{isRtl ? 'المقدمة التحريرية (عربي)' : 'Editorial Intro (AR)'}</label>
                <textarea value={editorialAr} onChange={(e) => setEditorialAr(e.target.value)} className={areaCls} />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">{isRtl ? 'المقدمة التحريرية (إنجليزي)' : 'Editorial Intro (EN)'}</label>
                <textarea dir="ltr" value={editorialEn} onChange={(e) => setEditorialEn(e.target.value)} className={areaCls} />
              </div>
            </div>
          </section>

          {/* Variants / Colors / Prices */}
          <section className="space-y-4 pt-6 border-t border-[#0C141C]/10">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A9761C]">
                {isRtl ? '02 · الألوان والأسعار والمخزون' : '02 · Color Variants & Pricing'}
              </h3>
              <button
                type="button"
                onClick={() => setVariants((prev) => [...prev, DEFAULT_VARIANT()])}
                className="h-8 px-3 rounded-lg bg-[#0C141C] text-white text-xs font-medium inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isRtl ? 'إضافة لون' : 'Add Variant'}</span>
              </button>
            </div>
            <div className="space-y-4">
              {variants.map((variant, idx) => (
                <div key={variant.id} className="p-4 rounded-xl bg-white border border-[#0C141C]/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#0C141C]">
                      {isRtl ? `لون #${idx + 1}` : `Variant #${idx + 1}`}
                    </span>
                    {variants.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setVariants((prev) => prev.filter((_, i) => i !== idx))}
                        className="text-xs text-[#9E2A2B] inline-flex items-center gap-1 hover:underline"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{isRtl ? 'حذف' : 'Remove'}</span>
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] text-[#6E6A66] mb-1">SKU</label>
                      <input
                        dir="ltr"
                        value={variant.sku}
                        onChange={(e) =>
                          setVariants((prev) => prev.map((v, i) => (i === idx ? { ...v, sku: e.target.value } : v)))
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#6E6A66] mb-1">{isRtl ? 'اسم اللون (عربي)' : 'Color (AR)'}</label>
                      <input
                        value={variant.colorName.ar}
                        onChange={(e) =>
                          setVariants((prev) =>
                            prev.map((v, i) =>
                              i === idx ? { ...v, colorName: { ...v.colorName, ar: e.target.value } } : v
                            )
                          )
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#6E6A66] mb-1">{isRtl ? 'اسم اللون (إنجليزي)' : 'Color (EN)'}</label>
                      <input
                        dir="ltr"
                        value={variant.colorName.en}
                        onChange={(e) =>
                          setVariants((prev) =>
                            prev.map((v, i) =>
                              i === idx ? { ...v, colorName: { ...v.colorName, en: e.target.value } } : v
                            )
                          )
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#6E6A66] mb-1">{isRtl ? 'كود اللون' : 'Hex Color'}</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={variant.colorHex}
                          onChange={(e) =>
                            setVariants((prev) => prev.map((v, i) => (i === idx ? { ...v, colorHex: e.target.value } : v)))
                          }
                          className="w-10 h-10 rounded-lg border border-[#0C141C]/15 cursor-pointer bg-white"
                        />
                        <input
                          dir="ltr"
                          value={variant.colorHex}
                          onChange={(e) =>
                            setVariants((prev) => prev.map((v, i) => (i === idx ? { ...v, colorHex: e.target.value } : v)))
                          }
                          className={inputCls}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#6E6A66] mb-1">{isRtl ? 'سعر قبل الخصم' : 'Compare At'}</label>
                      <input
                        type="number"
                        min={0}
                        value={variant.compareAtEgp ?? ''}
                        onChange={(e) =>
                          setVariants((prev) =>
                            prev.map((v, i) =>
                              i === idx
                                ? { ...v, compareAtEgp: e.target.value ? Number(e.target.value) : undefined }
                                : v
                            )
                          )
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#6E6A66] mb-1">{isRtl ? 'التوفر' : 'Availability'}</label>
                      <select
                        value={variant.availability}
                        onChange={(e) =>
                          setVariants((prev) =>
                            prev.map((v, i) => (i === idx ? { ...v, availability: e.target.value as AvailabilityStatus } : v))
                          )
                        }
                        className={inputCls}
                      >
                        <option value="in-stock">{isRtl ? 'متوفر' : 'In stock'}</option>
                        <option value="low-stock">{isRtl ? 'كمية محدودة' : 'Low stock'}</option>
                        <option value="coming-soon">{isRtl ? 'قريباً' : 'Coming soon'}</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#6E6A66] mb-1">{isRtl ? 'مقاسات (للخواتم)' : 'Ring Sizes (CSV)'}</label>
                      <input
                        dir="ltr"
                        placeholder="18, 20, 22"
                        value={variant.ringSizes?.join(', ') ?? ''}
                        onChange={(e) => {
                          const parsed = e.target.value
                            .split(',')
                            .map((x) => Number(x.trim()))
                            .filter((n) => Number.isFinite(n) && n > 0);
                          setVariants((prev) =>
                            prev.map((v, i) => (i === idx ? { ...v, ringSizes: parsed.length ? parsed : undefined } : v))
                          );
                        }}
                        className={inputCls}
                      />
                    </div>
                  </div>
                  <MediaPickerField
                    label={isRtl ? 'صورة هذا اللون' : 'Variant Image'}
                    value={variant.image}
                    onChange={(url) =>
                      setVariants((prev) => prev.map((v, i) => (i === idx ? { ...v, image: url } : v)))
                    }
                    isRtl={isRtl}
                    category={category === 'qwatch' ? 'watch' : category === 'zikr-ring' ? 'ring' : 'accessory'}
                    allowVideo={false}
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Gallery */}
          <section className="space-y-3 pt-6 border-t border-[#0C141C]/10">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A9761C]">
                {isRtl ? '03 · معرض صور وفيديوهات المنتج' : '03 · Product Gallery (Images & Videos)'}
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setGallery((prev) => [...prev, { src: '', alt: { ar: '', en: '' }, style: 'editorial' }])
                  }
                  className="h-8 px-3 rounded-lg border border-[#0C141C]/15 bg-white text-xs font-medium inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{isRtl ? 'إضافة ملف' : 'Add Media'}</span>
                </button>
                <button
                  type="button"
                  disabled={galleryUploading}
                  onClick={() => galleryMultiInputRef.current?.click()}
                  className="h-8 px-3 rounded-lg bg-[#0C141C] text-white text-xs font-medium inline-flex items-center gap-1 disabled:opacity-50"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>
                    {galleryUploading
                      ? isRtl ? 'جاري الرفع...' : 'Uploading...'
                      : isRtl ? 'رفع عدة ملفات' : 'Upload Multiple'}
                  </span>
                </button>
                <input
                  ref={galleryMultiInputRef}
                  type="file"
                  multiple
                  accept={`${MEDIA_ACCEPT_IMAGES},${MEDIA_ACCEPT_VIDEOS}`}
                  className="hidden"
                  onChange={handleGalleryMultiUpload}
                />
              </div>
            </div>
            {galleryError && <p className="text-xs text-[#9E2A2B] whitespace-pre-wrap">{galleryError}</p>}
            {gallery.map((img, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-white border border-[#0C141C]/10 space-y-2">
                <MediaPickerField
                  label={isRtl ? `ملف #${idx + 1}` : `Media #${idx + 1}`}
                  value={img.src}
                  onChange={(url) => setGallery((prev) => prev.map((g, i) => (i === idx ? { ...g, src: url } : g)))}
                  isRtl={isRtl}
                />
                {gallery.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setGallery((prev) => prev.filter((_, i) => i !== idx))}
                    className="text-xs text-[#9E2A2B] hover:underline"
                  >
                    {isRtl ? 'حذف الصورة' : 'Remove image'}
                  </button>
                )}
              </div>
            ))}
            <div className="p-4 rounded-xl bg-white border border-[#0C141C]/10">
              <DimControl
                isRtl={isRtl}
                value={heroDimOpacity}
                onChange={setHeroDimOpacity}
                label={isRtl ? 'تعتيم خلفية الهيرو (صورة/فيديو)' : 'Hero background dimming (image/video)'}
              />
            </div>
          </section>

          {/* Highlights & Specs */}
          <section className="space-y-4 pt-6 border-t border-[#0C141C]/10">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A9761C]">
                {isRtl ? '04 · أبرز المزايا' : '04 · Highlights'}
              </h3>
              <button
                type="button"
                onClick={() => setHighlights((prev) => [...prev, { label: { ar: '', en: '' }, value: { ar: '', en: '' } }])}
                className="h-8 px-3 rounded-lg border border-[#0C141C]/15 bg-white text-xs font-medium inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isRtl ? 'إضافة ميزة' : 'Add Highlight'}</span>
              </button>
            </div>
            <div className="space-y-2">
              {highlights.map((hl, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-5 gap-2 items-center">
                  <input placeholder={isRtl ? 'العنوان (عربي)' : 'Label AR'} value={hl.label.ar} onChange={(e) => setHighlights((p) => p.map((x, i) => (i === idx ? { ...x, label: { ...x.label, ar: e.target.value } } : x)))} className={inputCls} />
                  <input dir="ltr" placeholder="Label EN" value={hl.label.en} onChange={(e) => setHighlights((p) => p.map((x, i) => (i === idx ? { ...x, label: { ...x.label, en: e.target.value } } : x)))} className={inputCls} />
                  <input placeholder={isRtl ? 'القيمة (عربي)' : 'Value AR'} value={hl.value.ar} onChange={(e) => setHighlights((p) => p.map((x, i) => (i === idx ? { ...x, value: { ...x.value, ar: e.target.value } } : x)))} className={inputCls} />
                  <input dir="ltr" placeholder="Value EN" value={hl.value.en} onChange={(e) => setHighlights((p) => p.map((x, i) => (i === idx ? { ...x, value: { ...x.value, en: e.target.value } } : x)))} className={inputCls} />
                  <button type="button" onClick={() => setHighlights((p) => p.filter((_, i) => i !== idx))} className="h-10 px-3 rounded-lg text-xs text-[#9E2A2B] hover:bg-[#9E2A2B]/10">
                    <Trash2 className="w-4 h-4 mx-auto" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Feature Stories */}
          {hasChapterEditor ? (
            <ExperienceChaptersEditor isRtl={isRtl} chapters={experienceChapters} onChange={setExperienceChapters}
              closingTitle={closingTitle} closingBody={closingBody} onClosingChange={(title, body) => {
                setClosingTitle(title); setClosingBody(body);
              }} />
          ) : (
          <section className="space-y-4 pt-6 border-t border-[#0C141C]/10">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A9761C]">
                {isRtl ? '05 · فصول القصة داخل صفحة المنتج' : '05 · Product Story Chapters'}
              </h3>
              <button
                type="button"
                onClick={() =>
                  setFeatureStories((prev) => [
                    ...prev,
                    {
                      id: `story-${Date.now()}`,
                      kicker: { ar: '', en: '' },
                      title: { ar: '', en: '' },
                      description: { ar: '', en: '' },
                      image: '/src/assets/images/concept_sanctuary_light_1797930260418.jpg',
                      imageStyle: 'editorial',
                      tone: 'dark',
                    },
                  ])
                }
                className="h-8 px-3 rounded-lg border border-[#0C141C]/15 bg-white text-xs font-medium inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isRtl ? 'إضافة فصل' : 'Add Chapter'}</span>
              </button>
            </div>
            {featureStories.map((fs, idx) => (
              <div key={fs.id} className="p-4 rounded-xl bg-white border border-[#0C141C]/10 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">{isRtl ? `فصل #${idx + 1}` : `Chapter #${idx + 1}`}</span>
                  <button type="button" onClick={() => setFeatureStories((p) => p.filter((_, i) => i !== idx))} className="text-xs text-[#9E2A2B] hover:underline">
                    {isRtl ? 'حذف' : 'Remove'}
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input placeholder={isRtl ? 'عنوان فرعي (عربي)' : 'Kicker AR'} value={fs.kicker.ar} onChange={(e) => setFeatureStories((p) => p.map((x, i) => (i === idx ? { ...x, kicker: { ...x.kicker, ar: e.target.value } } : x)))} className={inputCls} />
                  <input dir="ltr" placeholder="Kicker EN" value={fs.kicker.en} onChange={(e) => setFeatureStories((p) => p.map((x, i) => (i === idx ? { ...x, kicker: { ...x.kicker, en: e.target.value } } : x)))} className={inputCls} />
                  <input placeholder={isRtl ? 'العنوان (عربي)' : 'Title AR'} value={fs.title.ar} onChange={(e) => setFeatureStories((p) => p.map((x, i) => (i === idx ? { ...x, title: { ...x.title, ar: e.target.value } } : x)))} className={inputCls} />
                  <input dir="ltr" placeholder="Title EN" value={fs.title.en} onChange={(e) => setFeatureStories((p) => p.map((x, i) => (i === idx ? { ...x, title: { ...x.title, en: e.target.value } } : x)))} className={inputCls} />
                  <textarea placeholder={isRtl ? 'الوصف (عربي)' : 'Description AR'} value={fs.description.ar} onChange={(e) => setFeatureStories((p) => p.map((x, i) => (i === idx ? { ...x, description: { ...x.description, ar: e.target.value } } : x)))} className={areaCls} />
                  <textarea dir="ltr" placeholder="Description EN" value={fs.description.en} onChange={(e) => setFeatureStories((p) => p.map((x, i) => (i === idx ? { ...x, description: { ...x.description, en: e.target.value } } : x)))} className={areaCls} />
                </div>
                <MediaPickerField
                  label={isRtl ? 'صورة أو فيديو الفصل' : 'Chapter Image/Video'}
                  value={fs.image}
                  onChange={(url) => setFeatureStories((p) => p.map((x, i) => (i === idx ? { ...x, image: url } : x)))}
                  isRtl={isRtl}
                />
              </div>
            ))}
          </section>
          )}

          {/* Specs, Box, FAQs */}
          {specGroups ? <SpecGroupsEditor groups={specGroups} onChange={setSpecGroups} isRtl={isRtl} /> : (
          <section className="space-y-4 pt-6 border-t border-[#0C141C]/10">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A9761C]">
                {isRtl ? '06 · المواصفات التقنية' : '06 · Technical Specs'}
              </h3>
              <button
                type="button"
                onClick={() => setSpecs((prev) => [...prev, { label: { ar: '', en: '' }, value: { ar: '', en: '' } }])}
                className="h-8 px-3 rounded-lg border border-[#0C141C]/15 bg-white text-xs font-medium inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isRtl ? 'إضافة مواصفة' : 'Add Spec'}</span>
              </button>
            </div>
            <div className="space-y-2">
              {specs.map((sp, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-5 gap-2 items-center">
                  <input placeholder={isRtl ? 'المواصفة (عربي)' : 'Label AR'} value={sp.label.ar} onChange={(e) => setSpecs((p) => p.map((x, i) => (i === idx ? { ...x, label: { ...x.label, ar: e.target.value } } : x)))} className={inputCls} />
                  <input dir="ltr" placeholder="Label EN" value={sp.label.en} onChange={(e) => setSpecs((p) => p.map((x, i) => (i === idx ? { ...x, label: { ...x.label, en: e.target.value } } : x)))} className={inputCls} />
                  <input placeholder={isRtl ? 'التفاصيل (عربي)' : 'Value AR'} value={sp.value.ar} onChange={(e) => setSpecs((p) => p.map((x, i) => (i === idx ? { ...x, value: { ...x.value, ar: e.target.value } } : x)))} className={inputCls} />
                  <input dir="ltr" placeholder="Value EN" value={sp.value.en} onChange={(e) => setSpecs((p) => p.map((x, i) => (i === idx ? { ...x, value: { ...x.value, en: e.target.value } } : x)))} className={inputCls} />
                  <button type="button" onClick={() => setSpecs((p) => p.filter((_, i) => i !== idx))} className="h-10 px-3 rounded-lg text-xs text-[#9E2A2B] hover:bg-[#9E2A2B]/10">
                    <Trash2 className="w-4 h-4 mx-auto" />
                  </button>
                </div>
              ))}
            </div>
            <button type="button" className="text-xs underline" onClick={() => setSpecGroups([
              { id: 'general', icon: 'layers', title: { ar: 'المواصفات', en: 'Specifications' }, items: specs },
            ])}>{isRtl ? 'تنظيم المواصفات في مجموعات' : 'Group specifications'}</button>
          </section>
          )}

          <section className="space-y-3 pt-6 border-t border-[#0C141C]/10">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A9761C]">
                {isRtl ? '07 · محتويات العلبة' : '07 · In the Box'}
              </h3>
              <button
                type="button"
                onClick={() => setInTheBox((prev) => [...prev, { ar: '', en: '' }])}
                className="h-8 px-3 rounded-lg border border-[#0C141C]/15 bg-white text-xs font-medium inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isRtl ? 'إضافة عنصر' : 'Add Item'}</span>
              </button>
            </div>
            <MediaPickerField
              label={isRtl ? 'صورة قسم «ماذا يوجد داخل العلبة»' : 'In the Box section image'}
              value={inTheBoxImage}
              onChange={setInTheBoxImage}
              isRtl={isRtl}
              category="accessory"
              allowVideo
            />
            {inTheBox.map((item, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-5 gap-2 items-center">
                <input className={`${inputCls} sm:col-span-2`} placeholder={isRtl ? 'العنصر (عربي)' : 'Item AR'} value={item.ar} onChange={(e) => setInTheBox((p) => p.map((x, i) => (i === idx ? { ...x, ar: e.target.value } : x)))} />
                <input dir="ltr" className={`${inputCls} sm:col-span-2`} placeholder="Item EN" value={item.en} onChange={(e) => setInTheBox((p) => p.map((x, i) => (i === idx ? { ...x, en: e.target.value } : x)))} />
                <button type="button" onClick={() => setInTheBox((p) => p.filter((_, i) => i !== idx))} className="h-10 px-3 rounded-lg text-[#9E2A2B] hover:bg-[#9E2A2B]/10">
                  <Trash2 className="w-4 h-4 mx-auto" />
                </button>
              </div>
            ))}
          </section>

          <section className="space-y-3 pt-6 border-t border-[#0C141C]/10">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A9761C]">
                {isRtl ? '08 · الأسئلة الشائعة للمنتج' : '08 · Product FAQs'}
              </h3>
              <button
                type="button"
                onClick={() => setFaqs((prev) => [...prev, { question: { ar: '', en: '' }, answer: { ar: '', en: '' } }])}
                className="h-8 px-3 rounded-lg border border-[#0C141C]/15 bg-white text-xs font-medium inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isRtl ? 'إضافة سؤال' : 'Add FAQ'}</span>
              </button>
            </div>
            {faqs.map((faq, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-white border border-[#0C141C]/10 space-y-2">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <input placeholder={isRtl ? 'السؤال (عربي)' : 'Question AR'} value={faq.question.ar} onChange={(e) => setFaqs((p) => p.map((x, i) => (i === idx ? { ...x, question: { ...x.question, ar: e.target.value } } : x)))} className={inputCls} />
                  <input dir="ltr" placeholder="Question EN" value={faq.question.en} onChange={(e) => setFaqs((p) => p.map((x, i) => (i === idx ? { ...x, question: { ...x.question, en: e.target.value } } : x)))} className={inputCls} />
                  <textarea placeholder={isRtl ? 'الإجابة (عربي)' : 'Answer AR'} value={faq.answer.ar} onChange={(e) => setFaqs((p) => p.map((x, i) => (i === idx ? { ...x, answer: { ...x.answer, ar: e.target.value } } : x)))} className={areaCls} />
                  <textarea dir="ltr" placeholder="Answer EN" value={faq.answer.en} onChange={(e) => setFaqs((p) => p.map((x, i) => (i === idx ? { ...x, answer: { ...x.answer, en: e.target.value } } : x)))} className={areaCls} />
                </div>
                <button type="button" onClick={() => setFaqs((p) => p.filter((_, i) => i !== idx))} className="text-xs text-[#9E2A2B] hover:underline">
                  {isRtl ? 'حذف السؤال' : 'Remove FAQ'}
                </button>
              </div>
            ))}
          </section>
        </div>

        <div className="px-6 py-4 bg-white border-t border-[#0C141C]/10 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="h-10 px-5 rounded-full border border-[#0C141C]/15 text-sm font-medium text-[#0C141C] hover:border-[#0C141C]"
          >
            {isRtl ? 'إلغاء' : 'Cancel'}
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="h-10 px-7 rounded-full bg-[#E0AC3E] text-[#05090D] text-sm font-semibold hover:bg-[#E3B657] disabled:opacity-50 transition-colors"
          >
            {submitting ? (isRtl ? 'جاري الحفظ...' : 'Saving...') : isRtl ? 'حفظ المنتج' : 'Save Product'}
          </button>
        </div>
      </form>
    </div>
  );
}
