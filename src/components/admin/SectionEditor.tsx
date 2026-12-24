import { useState } from 'react';
import { X } from 'lucide-react';
import type { CmsSection, CmsSectionLayout, CmsSectionPageKey } from '../../types/cms';
import { MediaListField } from './MediaListField';
import { ImageFrameFields } from './ImageFrameFields';
import { CmsSectionList } from '../CmsSectionList';
import { mediaListFrom } from '../../utils/media';
import { defaultSectionDim, sectionDim } from '../../utils/dimming';

interface SectionEditorProps {
  initial?: CmsSection;
  defaultPageKey: CmsSectionPageKey;
  nextSortOrder: number;
  isRtl: boolean;
  onSave: (section: CmsSection) => Promise<void>;
  onCancel: () => void;
}

const ROUTE_PRESETS = [
  { labelAr: 'الرئيسية', labelEn: 'Home', value: '/' },
  { labelAr: 'كل الفئات / المتجر', labelEn: 'Shop', value: '/shop' },
  { labelAr: 'الساعات', labelEn: 'Watches', value: '/category/watches' },
  { labelAr: 'خواتم التسبيح', labelEn: 'Tasbih Rings', value: '/category/tasbih-rings' },
  { labelAr: 'مستلزمات أخرى', labelEn: 'Other Accessories', value: '/category/other-accessories' },
  { labelAr: 'صفحة خاتم جود لايت', labelEn: 'Zikr Ring Page', value: '/zikr-ring' },
  { labelAr: 'صفحة ساعة كيو وتش اس لايت 6', labelEn: 'Qwatch Page', value: '/qwatch' },
  { labelAr: 'شراء خاتم جود لايت', labelEn: 'Buy Zikr Ring', value: '/buy/zikr-ring-jood-lite' },
  { labelAr: 'شراء ساعة كيو وتش اس لايت 6', labelEn: 'Buy Qwatch', value: '/buy/qwatch-s6-lite' },
  { labelAr: 'المنظومة', labelEn: 'Ecosystem', value: '/ecosystem' },
  { labelAr: 'عن iQibla', labelEn: 'About', value: '/about' },
  { labelAr: 'تتبع الطلب', labelEn: 'Track Order', value: '/tracking' },
  { labelAr: 'الدعم', labelEn: 'Support', value: '/support' },
];

export function SectionEditor({
  initial,
  defaultPageKey,
  nextSortOrder,
  isRtl,
  onSave,
  onCancel,
}: SectionEditorProps) {
  const [pageKey, setPageKey] = useState<CmsSectionPageKey>(initial?.pageKey ?? defaultPageKey);
  const [layout, setLayout] = useState<CmsSectionLayout>(initial?.layout ?? 'split-showcase');
  const [tone, setTone] = useState<CmsSection['tone']>(initial?.tone ?? 'light');
  const [bgColor, setBgColor] = useState(initial?.bgColor ?? '#FFFFFF');
  const [textColor, setTextColor] = useState(initial?.textColor ?? '#0C141C');
  const [accentColor, setAccentColor] = useState(initial?.accentColor ?? '#E0AC3E');
  const [span, setSpan] = useState<'half' | 'full'>(initial?.span ?? 'half');
  const [imagePosition, setImagePosition] = useState<'start' | 'end' | 'background'>(
    initial?.imagePosition ?? 'end'
  );
  const [visible, setVisible] = useState(initial?.visible ?? true);
  const [eyebrowAr, setEyebrowAr] = useState(initial?.eyebrow.ar ?? '');
  const [eyebrowEn, setEyebrowEn] = useState(initial?.eyebrow.en ?? '');
  const [headlineAr, setHeadlineAr] = useState(initial?.headline.ar ?? '');
  const [headlineEn, setHeadlineEn] = useState(initial?.headline.en ?? '');
  const [bodyAr, setBodyAr] = useState(initial?.body.ar ?? '');
  const [bodyEn, setBodyEn] = useState(initial?.body.en ?? '');
  const [navLabelAr, setNavLabelAr] = useState(initial?.navLabel?.ar ?? '');
  const [navLabelEn, setNavLabelEn] = useState(initial?.navLabel?.en ?? '');
  const [media, setMedia] = useState<string[]>(() =>
    mediaListFrom(initial?.image ?? '/src/assets/images/concept_sanctuary_light_1797930260418.jpg', initial?.media)
  );
  const [focusX, setFocusX] = useState(initial?.imageFocusX ?? 50);
  const [focusY, setFocusY] = useState(
    initial?.imageFocusY ?? ((initial?.layout ?? 'split-showcase') === 'split-showcase' ? 100 : 50)
  );
  const [zoom, setZoom] = useState(initial?.imageZoom ?? 1);
  const [dimOpacity, setDimOpacity] = useState(() =>
    initial ? sectionDim(initial) : defaultSectionDim('split-showcase', 'light')
  );
  const [filmCaptionAr, setFilmCaptionAr] = useState(initial?.filmCaption?.ar ?? '');
  const [filmCaptionEn, setFilmCaptionEn] = useState(initial?.filmCaption?.en ?? '');
  const [hasPrimaryCta, setHasPrimaryCta] = useState(Boolean(initial?.primaryCta));
  const [primaryLabelAr, setPrimaryLabelAr] = useState(initial?.primaryCta?.label.ar ?? 'اكتشف المزيد');
  const [primaryLabelEn, setPrimaryLabelEn] = useState(initial?.primaryCta?.label.en ?? 'Learn more');
  const [primaryTarget, setPrimaryTarget] = useState((initial?.primaryCta?.targetRoute ?? '/shop').replace(/^#\//, '/'));
  const [hasSecondaryCta, setHasSecondaryCta] = useState(Boolean(initial?.secondaryCta));
  const [secondaryLabelAr, setSecondaryLabelAr] = useState(initial?.secondaryCta?.label.ar ?? 'اشترِ الآن');
  const [secondaryLabelEn, setSecondaryLabelEn] = useState(initial?.secondaryCta?.label.en ?? 'Buy');
  const [secondaryTarget, setSecondaryTarget] = useState((initial?.secondaryCta?.targetRoute ?? '/category/watches').replace(/^#\//, '/'));
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const buildSection = (): CmsSection => {
    const cleanMedia = media.map((item) => item.trim()).filter(Boolean);
    return {
      id: initial?.id ?? `sec-${pageKey}-preview`,
      pageKey, layout, sortOrder: initial?.sortOrder ?? nextSortOrder, visible, tone,
      bgColor: tone === 'custom' ? bgColor : undefined,
      textColor: tone === 'custom' ? textColor : undefined,
      accentColor, span, imagePosition,
      eyebrow: { ar: eyebrowAr.trim(), en: eyebrowEn.trim() },
      headline: { ar: headlineAr.trim(), en: headlineEn.trim() },
      body: { ar: bodyAr.trim(), en: bodyEn.trim() },
      navLabel: navLabelAr.trim() || navLabelEn.trim() ? { ar: navLabelAr.trim(), en: navLabelEn.trim() } : undefined,
      image: cleanMedia[0],
      media: cleanMedia.length ? cleanMedia : undefined,
      imageFocusX: focusX,
      imageFocusY: focusY,
      imageZoom: zoom,
      dimOpacity,
      imageAlt: { ar: headlineAr.trim(), en: headlineEn.trim() },
      filmCaption: filmCaptionAr.trim() || filmCaptionEn.trim() ? { ar: filmCaptionAr.trim(), en: filmCaptionEn.trim() } : undefined,
      primaryCta: hasPrimaryCta ? {
        label: { ar: primaryLabelAr.trim(), en: primaryLabelEn.trim() },
        targetRoute: primaryTarget.trim() || '/shop', style: 'primary',
      } : undefined,
      secondaryCta: hasSecondaryCta ? {
        label: { ar: secondaryLabelAr.trim(), en: secondaryLabelEn.trim() },
        targetRoute: secondaryTarget.trim() || '/shop', style: 'link',
      } : undefined,
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!headlineAr.trim() && !headlineEn.trim()) {
      setError(isRtl ? 'يرجى إدخال عنوان القسم.' : 'Please enter a section headline.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const next = { ...buildSection(), id: initial?.id ?? `sec-${pageKey}-${Date.now()}` };
      await onSave(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : isRtl ? 'حدث خطأ أثناء الحفظ' : 'Failed to save section.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls =
    'w-full h-10 px-3 rounded-lg bg-white border border-[#0C141C]/15 text-sm text-[#0C141C] focus:outline-none focus:border-[#E0AC3E]';
  const areaCls =
    'w-full min-h-[80px] p-3 rounded-lg bg-white border border-[#0C141C]/15 text-sm text-[#0C141C] focus:outline-none focus:border-[#E0AC3E] resize-y';

  return (
    <div className="fixed inset-0 z-[60] bg-[#05090D]/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-3xl max-h-[92vh] bg-[#FFFFFF] rounded-2xl border border-[#0C141C]/10 shadow-2xl flex flex-col overflow-hidden"
      >
        <div className="px-6 py-4 bg-white border-b border-[#0C141C]/10 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#0C141C]">
              {initial
                ? isRtl ? `تعديل السيكشن: ${initial.headline.ar}` : `Edit Section: ${initial.headline.en}`
                : isRtl ? 'إضافة سيكشن جديد' : 'Add New Section'}
            </h2>
            <p className="text-xs text-[#6E6A66] mt-0.5">
              {isRtl
                ? 'اختر التصميم والألوان والنصوص والصورة والأزرار لهذا القسم.'
                : 'Choose layout style, theme colors, bilingual copy, media, and CTAs.'}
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

        <div className="p-6 overflow-y-auto space-y-6">
          {error && (
            <div className="p-3 rounded-lg bg-[#9E2A2B]/10 border border-[#9E2A2B]/25 text-xs font-medium text-[#9E2A2B]">
              {error}
            </div>
          )}

          <details open className="rounded-xl border border-[#0C141C]/10 overflow-hidden">
            <summary className="cursor-pointer px-4 py-3 text-sm font-semibold text-[#0C141C]">
              {isRtl ? 'معاينة مباشرة للقسم' : 'Live section preview'}
            </summary>
            <div className="h-[280px] overflow-hidden border-t border-[#0C141C]/10 bg-white" inert>
              <div style={{ zoom: 0.45, width: '222.22%' }}>
                <CmsSectionList sections={[buildSection()]} />
              </div>
            </div>
          </details>

          {/* Layout & Colors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">{isRtl ? 'الصفحة' : 'Target Page'}</label>
              <select value={pageKey} onChange={(e) => setPageKey(e.target.value as CmsSectionPageKey)} className={inputCls}>
                <option value="home">{isRtl ? 'الرئيسية (Home)' : 'Home'}</option>
                <option value="watches">{isRtl ? 'الساعات (Watches)' : 'Watches'}</option>
                <option value="tasbih-rings">{isRtl ? 'خواتم التسبيح' : 'Tasbih Rings'}</option>
                <option value="other-accessories">{isRtl ? 'مستلزمات أخرى' : 'Other Accessories'}</option>
                <option value="ecosystem">{isRtl ? 'المنظومة' : 'Ecosystem'}</option>
                <option value="about">{isRtl ? 'عن iQibla' : 'About'}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{isRtl ? 'شكل السيكشن' : 'Layout Style'}</label>
              <select
                value={layout}
                onChange={(e) => {
                  const nextLayout = e.target.value as CmsSectionLayout;
                  // Follow the new layout's default dimming while the slider is still untouched.
                  if (dimOpacity === defaultSectionDim(layout, tone)) {
                    setDimOpacity(defaultSectionDim(nextLayout, tone));
                  }
                  setLayout(nextLayout);
                }}
                className={inputCls}
              >
                <option value="hero-dark">{isRtl ? 'هيرو سينمائي كامل' : 'Full-bleed Hero'}</option>
                <option value="split-showcase">{isRtl ? 'نص بجانب صورة (Split)' : 'Split Showcase'}</option>
                <option value="ambient-band">{isRtl ? 'خلفية كاملة بحركة هادئة' : 'Ambient Full Band'}</option>
                <option value="promo-grid-item">{isRtl ? 'بطاقة ضمن شبكة العروض' : 'Promo Grid Card'}</option>
                <option value="editorial-text">{isRtl ? 'نص تحريري متمركز' : 'Centered Editorial Text'}</option>
                <option value="cta-banner">{isRtl ? 'بانر دعوة لإجراء (CTA)' : 'Closing CTA Banner'}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{isRtl ? 'طابع الألوان' : 'Color Theme'}</label>
              <select
                value={tone}
                onChange={(e) => {
                  const nextTone = e.target.value as CmsSection['tone'];
                  if (dimOpacity === defaultSectionDim(layout, tone)) {
                    setDimOpacity(defaultSectionDim(layout, nextTone));
                  }
                  setTone(nextTone);
                }}
                className={inputCls}
              >
                <option value="dark">{isRtl ? 'داكن (Obsidian)' : 'Dark (Obsidian)'}</option>
                <option value="light">{isRtl ? 'فاتح (Alabaster)' : 'Light (Alabaster)'}</option>
                <option value="sand">{isRtl ? 'رملي دافئ (Sand)' : 'Warm Sand'}</option>
                <option value="custom">{isRtl ? 'ألوان مخصصة' : 'Custom Colors'}</option>
              </select>
            </div>

            {layout === 'split-showcase' && (
              <div>
                <label className="block text-xs font-medium mb-1">{isRtl ? 'موقع الصورة' : 'Image Side'}</label>
                <select value={imagePosition} onChange={(e) => setImagePosition(e.target.value as 'start' | 'end')} className={inputCls}>
                  <option value="end">{isRtl ? 'بجانب النص (يسار في العربي)' : 'End Side'}</option>
                  <option value="start">{isRtl ? 'بداية السطر (يمين في العربي)' : 'Start Side'}</option>
                </select>
              </div>
            )}

            {layout === 'promo-grid-item' && (
              <div>
                <label className="block text-xs font-medium mb-1">{isRtl ? 'عرض البطاقة' : 'Card Span'}</label>
                <select value={span} onChange={(e) => setSpan(e.target.value as 'half' | 'full')} className={inputCls}>
                  <option value="half">{isRtl ? 'نصف العرض (بطاقتان بجانب بعض)' : 'Half Width'}</option>
                  <option value="full">{isRtl ? 'عرض كامل' : 'Full Width'}</option>
                </select>
              </div>
            )}

            <div className="flex items-end pb-2">
              <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input type="checkbox" checked={visible} onChange={(e) => setVisible(e.target.checked)} className="w-4 h-4 accent-[#0C141C]" />
                <span>{isRtl ? 'ظاهر للمستخدمين' : 'Visible on storefront'}</span>
              </label>
            </div>
          </div>

          {/* Color Pickers */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-white border border-[#0C141C]/10">
            <div>
              <label className="block text-[11px] font-medium text-[#6E6A66] mb-1">
                {isRtl ? 'لون التمييز / الزر' : 'Accent Color'}
              </label>
              <div className="flex items-center gap-2">
                <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="w-9 h-9 rounded border border-[#0C141C]/15 cursor-pointer" />
                <input dir="ltr" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className={inputCls} />
              </div>
            </div>
            {tone === 'custom' && (
              <>
                <div>
                  <label className="block text-[11px] font-medium text-[#6E6A66] mb-1">
                    {isRtl ? 'لون الخلفية' : 'Background Color'}
                  </label>
                  <div className="flex items-center gap-2">
                    <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-9 h-9 rounded border border-[#0C141C]/15 cursor-pointer" />
                    <input dir="ltr" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className={inputCls} />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#6E6A66] mb-1">
                    {isRtl ? 'لون النص' : 'Text Color'}
                  </label>
                  <div className="flex items-center gap-2">
                    <input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} className="w-9 h-9 rounded border border-[#0C141C]/15 cursor-pointer" />
                    <input dir="ltr" value={textColor} onChange={(e) => setTextColor(e.target.value)} className={inputCls} />
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Copy */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">{isRtl ? 'عنوان علوي صغير (عربي)' : 'Eyebrow (AR)'}</label>
              <input value={eyebrowAr} onChange={(e) => setEyebrowAr(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{isRtl ? 'عنوان علوي صغير (إنجليزي)' : 'Eyebrow (EN)'}</label>
              <input dir="ltr" value={eyebrowEn} onChange={(e) => setEyebrowEn(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{isRtl ? 'العنوان الرئيسي (عربي)' : 'Headline (AR)'}</label>
              <input value={headlineAr} onChange={(e) => setHeadlineAr(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{isRtl ? 'العنوان الرئيسي (إنجليزي)' : 'Headline (EN)'}</label>
              <input dir="ltr" value={headlineEn} onChange={(e) => setHeadlineEn(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{isRtl ? 'النص / الوصف (عربي)' : 'Body Copy (AR)'}</label>
              <textarea value={bodyAr} onChange={(e) => setBodyAr(e.target.value)} className={areaCls} />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{isRtl ? 'النص / الوصف (إنجليزي)' : 'Body Copy (EN)'}</label>
              <textarea dir="ltr" value={bodyEn} onChange={(e) => setBodyEn(e.target.value)} className={areaCls} />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">
                {isRtl ? 'اسم التبويب (عربي) — لصفحة المنظومة' : 'Tab Label (AR) — ecosystem page'}
              </label>
              <input value={navLabelAr} onChange={(e) => setNavLabelAr(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">
                {isRtl ? 'اسم التبويب (إنجليزي) — لصفحة المنظومة' : 'Tab Label (EN) — ecosystem page'}
              </label>
              <input dir="ltr" value={navLabelEn} onChange={(e) => setNavLabelEn(e.target.value)} className={inputCls} />
            </div>
          </div>

          {layout !== 'editorial-text' && (
            <MediaListField
              label={isRtl ? 'صور وفيديوهات السيكشن' : 'Section Images & Videos'}
              values={media}
              onChange={setMedia}
              isRtl={isRtl}
              category="hero"
            />
          )}

          {layout !== 'editorial-text' && (
            <ImageFrameFields
              isRtl={isRtl}
              focusX={focusX}
              focusY={focusY}
              zoom={zoom}
              dimOpacity={dimOpacity}
              onFocusXChange={setFocusX}
              onFocusYChange={setFocusY}
              onZoomChange={setZoom}
              onDimChange={setDimOpacity}
              onReset={() => {
                setFocusX(50);
                setFocusY(layout === 'split-showcase' ? 100 : 50);
                setZoom(1);
                setDimOpacity(defaultSectionDim(layout, tone));
              }}
            />
          )}

          {(layout === 'hero-dark' || layout === 'ambient-band' || layout === 'cta-banner') && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">{isRtl ? 'وصف المشهد (عربي)' : 'Ambient Caption (AR)'}</label>
                <input value={filmCaptionAr} onChange={(e) => setFilmCaptionAr(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">{isRtl ? 'وصف المشهد (إنجليزي)' : 'Ambient Caption (EN)'}</label>
                <input dir="ltr" value={filmCaptionEn} onChange={(e) => setFilmCaptionEn(e.target.value)} className={inputCls} />
              </div>
            </div>
          )}

          {/* CTAs */}
          <div className="p-4 rounded-xl bg-white border border-[#0C141C]/10 space-y-4">
            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input type="checkbox" checked={hasPrimaryCta} onChange={(e) => setHasPrimaryCta(e.target.checked)} className="w-4 h-4 accent-[#0C141C]" />
              <span>{isRtl ? 'الزر الأساسي (Primary CTA)' : 'Primary Button'}</span>
            </label>
            {hasPrimaryCta && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input placeholder={isRtl ? 'نص الزر (عربي)' : 'Label AR'} value={primaryLabelAr} onChange={(e) => setPrimaryLabelAr(e.target.value)} className={inputCls} />
                <input dir="ltr" placeholder="Label EN" value={primaryLabelEn} onChange={(e) => setPrimaryLabelEn(e.target.value)} className={inputCls} />
                <select value={primaryTarget} onChange={(e) => setPrimaryTarget(e.target.value)} className={inputCls}>
                  {ROUTE_PRESETS.map((r) => (
                    <option key={r.value} value={r.value}>
                      {isRtl ? r.labelAr : r.labelEn}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="pt-3 border-t border-[#0C141C]/[0.07]">
              <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input type="checkbox" checked={hasSecondaryCta} onChange={(e) => setHasSecondaryCta(e.target.checked)} className="w-4 h-4 accent-[#0C141C]" />
                <span>{isRtl ? 'الزر الثانوي (Secondary CTA)' : 'Secondary Button'}</span>
              </label>
              {hasSecondaryCta && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
                  <input placeholder={isRtl ? 'نص الزر (عربي)' : 'Label AR'} value={secondaryLabelAr} onChange={(e) => setSecondaryLabelAr(e.target.value)} className={inputCls} />
                  <input dir="ltr" placeholder="Label EN" value={secondaryLabelEn} onChange={(e) => setSecondaryLabelEn(e.target.value)} className={inputCls} />
                  <select value={secondaryTarget} onChange={(e) => setSecondaryTarget(e.target.value)} className={inputCls}>
                    {ROUTE_PRESETS.map((r) => (
                      <option key={r.value} value={r.value}>
                        {isRtl ? r.labelAr : r.labelEn}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-white border-t border-[#0C141C]/10 flex items-center justify-end gap-3">
          <button type="button" onClick={onCancel} className="h-10 px-5 rounded-full border border-[#0C141C]/15 text-sm font-medium text-[#0C141C]">
            {isRtl ? 'إلغاء' : 'Cancel'}
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="h-10 px-7 rounded-full bg-[#E0AC3E] text-[#05090D] text-sm font-semibold hover:bg-[#E3B657] disabled:opacity-50 transition-colors"
          >
            {submitting ? (isRtl ? 'جاري الحفظ...' : 'Saving...') : isRtl ? 'حفظ السيكشن' : 'Save Section'}
          </button>
        </div>
      </form>
    </div>
  );
}
