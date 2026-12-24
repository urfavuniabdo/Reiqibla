import type { LocalizedText, ProductExperienceChapter } from '../../types/store';
import { MediaPickerField } from './MediaPickerField';
import { DimControl } from './DimControl';
import { chapterDim } from '../../utils/dimming';

interface Props {
  isRtl: boolean;
  chapters: ProductExperienceChapter[];
  onChange: (chapters: ProductExperienceChapter[]) => void;
  closingTitle: LocalizedText;
  closingBody: LocalizedText;
  onClosingChange: (title: LocalizedText, body: LocalizedText) => void;
}

const layouts: ProductExperienceChapter['layout'][] = ['split-dark', 'split-light', 'full-dark', 'centered-dark', 'ambient-dark', 'ambient-light'];
const empty = (): LocalizedText => ({ ar: '', en: '' });

export function ExperienceChaptersEditor({ isRtl, chapters, onChange, closingTitle, closingBody, onClosingChange }: Props) {
  const input = 'w-full rounded-lg border border-[#0C141C]/15 bg-white p-3 text-sm';
  const update = (index: number, patch: Partial<ProductExperienceChapter>) =>
    onChange(chapters.map((chapter, i) => i === index ? { ...chapter, ...patch } : chapter));
  const move = (index: number, delta: number) => {
    const next = [...chapters];
    [next[index], next[index + delta]] = [next[index + delta], next[index]];
    onChange(next);
  };
  return (
    <section className="space-y-4 border-t border-[#0C141C]/10 pt-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold text-[#A9761C]">{isRtl ? 'فصول صفحة المنتج' : 'Product page chapters'}</h3>
        <button type="button" className="text-sm underline" onClick={() => onChange([...chapters, {
          id: `chapter-${Date.now()}`, layout: 'split-dark', kicker: empty(), title: empty(), body: empty(), image: '', alt: empty(),
        }])}>{isRtl ? 'إضافة فصل' : 'Add chapter'}</button>
      </div>
      {chapters.map((chapter, index) => (
        <div key={chapter.id} className="space-y-3 rounded-xl border border-[#0C141C]/10 bg-white p-4">
          <div className="flex flex-wrap gap-3 text-xs">
            <span>{isRtl ? 'فصل' : 'Chapter'} {index + 1}</span>
            <button type="button" disabled={index === 0} onClick={() => move(index, -1)} className="underline disabled:opacity-30">↑</button>
            <button type="button" disabled={index === chapters.length - 1} onClick={() => move(index, 1)} className="underline disabled:opacity-30">↓</button>
            <button type="button" onClick={() => onChange(chapters.filter((_, i) => i !== index))} className="text-red-700 underline">{isRtl ? 'حذف' : 'Remove'}</button>
          </div>
          <select value={chapter.layout} className={input} onChange={(e) => update(index, { layout: e.target.value as ProductExperienceChapter['layout'] })}>
            {layouts.map((layout) => <option key={layout} value={layout}>{layout}</option>)}
          </select>
          {(['kicker', 'title', 'body', 'alt'] as const).map((field) => (
            <div key={field} className="grid gap-2 md:grid-cols-2">
              <label className="text-xs">{field} · AR<textarea dir="rtl" className={input} value={chapter[field].ar} onChange={(e) => update(index, { [field]: { ...chapter[field], ar: e.target.value } })} /></label>
              <label className="text-xs">{field} · EN<textarea dir="ltr" className={input} value={chapter[field].en} onChange={(e) => update(index, { [field]: { ...chapter[field], en: e.target.value } })} /></label>
            </div>
          ))}
          <MediaPickerField label={isRtl ? 'صورة أو فيديو الفصل' : 'Chapter media'} value={chapter.image} isRtl={isRtl}
            onChange={(image) => update(index, { image })} />
          <DimControl
            isRtl={isRtl}
            value={chapterDim(chapter)}
            onChange={(value) => update(index, { dimOpacity: value })}
            label={isRtl ? 'تعتيم صورة/فيديو الفصل' : 'Chapter image/video dimming'}
          />
        </div>
      ))}
      <div className="grid gap-2 md:grid-cols-2">
        {(['ar', 'en'] as const).map((locale) => (
          <div key={locale} className="space-y-2" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
            <label className="text-xs">{isRtl ? 'عنوان الخاتمة' : 'Closing title'} · {locale.toUpperCase()}
              <input className={input} value={closingTitle[locale]} onChange={(e) => onClosingChange({ ...closingTitle, [locale]: e.target.value }, closingBody)} />
            </label>
            <label className="text-xs">{isRtl ? 'نص الخاتمة' : 'Closing text'} · {locale.toUpperCase()}
              <textarea className={input} value={closingBody[locale]} onChange={(e) => onClosingChange(closingTitle, { ...closingBody, [locale]: e.target.value })} />
            </label>
          </div>
        ))}
      </div>
    </section>
  );
}
