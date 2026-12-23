import { useState } from 'react';
import { X } from 'lucide-react';
import type { CmsAboutMedia } from '../../types/cms';
import { MediaListField } from './MediaListField';

interface AboutMediaEditorProps {
  initial: CmsAboutMedia;
  isRtl: boolean;
  onCancel: () => void;
  onSave: (media: CmsAboutMedia) => Promise<void>;
}

export function AboutMediaEditor({ initial, isRtl, onCancel, onSave }: AboutMediaEditorProps) {
  const [hero, setHero] = useState(() => [...initial.hero]);
  const [gallery, setGallery] = useState(() => [...initial.gallery]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      const clean = (items: string[]) => items.map((item) => item.trim()).filter(Boolean);
      await onSave({ hero: clean(hero), gallery: clean(gallery) });
    } catch (err) {
      setError(err instanceof Error ? err.message : isRtl ? 'تعذر حفظ الصور' : 'Could not save images.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] bg-[#05090D]/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <div role="dialog" aria-modal="true" aria-label={isRtl ? 'صور صفحة عن iQibla' : 'About page media'} className="w-full max-w-3xl max-h-[92vh] bg-white rounded-2xl border border-[#0C141C]/10 shadow-2xl flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-[#0C141C]/10 flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#0C141C]">{isRtl ? 'صور صفحة عن iQibla' : 'About page media'}</h2>
          <button type="button" onClick={onCancel} aria-label={isRtl ? 'إغلاق' : 'Close'} className="w-9 h-9 rounded-full hover:bg-[#0C141C]/[0.06] inline-flex items-center justify-center">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto space-y-6">
          <MediaListField label={isRtl ? 'صور وفيديوهات خلفية الصفحة' : 'Page background images & videos'} values={hero} onChange={setHero} isRtl={isRtl} category="hero" />
          <MediaListField
            label={isRtl ? 'صور وفيديوهات قسم الفلسفة' : 'Philosophy gallery images & videos'}
            values={gallery}
            onChange={setGallery}
            isRtl={isRtl}
            hint={isRtl ? 'تظهر الملفات بجانب بعضها بنفس الترتيب.' : 'Files appear in a grid in this order.'}
          />
          {error && <p role="alert" className="text-xs text-[#9E2A2B]">{error}</p>}
        </div>
        <div className="px-6 py-4 border-t border-[#0C141C]/10 flex items-center justify-end gap-3">
          <button type="button" onClick={onCancel} className="h-10 px-5 rounded-full border border-[#0C141C]/15 text-sm font-medium">{isRtl ? 'إلغاء' : 'Cancel'}</button>
          <button type="button" onClick={save} disabled={saving} className="h-10 px-7 rounded-full bg-[#E0AC3E] text-[#05090D] text-sm font-semibold disabled:opacity-50">
            {saving ? (isRtl ? 'جاري الحفظ...' : 'Saving...') : isRtl ? 'حفظ الصور' : 'Save media'}
          </button>
        </div>
      </div>
    </div>
  );
}
