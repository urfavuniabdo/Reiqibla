import { useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Check, Film, Image as ImageIcon, Plus, Trash2, Upload, X } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { isVideoUrl } from '../../utils/media';
import { MediaThumb } from '../MediaThumb';
import { MEDIA_ACCEPT_IMAGES, MEDIA_ACCEPT_VIDEOS, TypeFilterTabs } from './MediaPickerField';

interface MediaListFieldProps {
  label: string;
  values: string[];
  onChange: (next: string[]) => void;
  isRtl: boolean;
  category?: 'hero' | 'watch' | 'ring' | 'accessory' | 'editorial' | 'uploaded';
  allowVideo?: boolean;
  hint?: string;
}

/**
 * Ordered list of images and videos for one media slot.
 * The storefront shows the items one after another, in this order.
 */
export function MediaListField({
  label,
  values,
  onChange,
  isRtl,
  category = 'editorial',
  allowVideo = true,
  hint,
}: MediaListFieldProps) {
  const { cms, uploadMediaFile } = useCms();
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [typeFilter, setTypeFilter] = useState<'all' | 'image' | 'video'>('all');
  const [selected, setSelected] = useState<string[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  const libraryItems = useMemo(
    () =>
      cms.media.filter((item) => {
        if (typeFilter === 'all') return true;
        const video = isVideoUrl(item.url);
        return typeFilter === 'video' ? video : !video;
      }),
    [cms.media, typeFilter]
  );

  const addItems = (urls: string[]) => {
    if (urls.length === 0) return;
    onChange([...values, ...urls]);
  };

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setError(null);
    setUploading(true);
    const urls: string[] = [];
    const errors: string[] = [];
    try {
      for (let i = 0; i < files.length; i += 1) {
        setProgress(`${i + 1}/${files.length}`);
        try {
          const uploaded = await uploadMediaFile(
            files[i],
            files[i].name.replace(/\.[^/.]+$/, ''),
            category
          );
          urls.push(uploaded.url);
        } catch (err) {
          errors.push(
            `${files[i].name}: ${err instanceof Error ? err.message : isRtl ? 'فشل الرفع' : 'Upload failed'}`
          );
        }
      }
      addItems(urls);
      if (errors.length > 0) setError(errors.join(' | '));
    } finally {
      setUploading(false);
      setProgress('');
      e.target.value = '';
    }
  };

  const move = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= values.length) return;
    const next = [...values];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  const updateAt = (index: number, url: string) => {
    onChange(values.map((item, i) => (i === index ? url : item)));
  };

  const removeAt = (index: number) => {
    onChange(values.filter((_, i) => i !== index));
  };

  const toggleSelected = (url: string) => {
    setSelected((prev) => (prev.includes(url) ? prev.filter((u) => u !== url) : [...prev, url]));
  };

  const confirmLibrary = () => {
    addItems(selected.filter((url) => !values.includes(url)));
    setSelected([]);
    setPickerOpen(false);
  };

  const accept = allowVideo ? `${MEDIA_ACCEPT_IMAGES},${MEDIA_ACCEPT_VIDEOS}` : MEDIA_ACCEPT_IMAGES;

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <label className="block text-xs font-semibold text-[#0C141C]">{label}</label>
          <p className="text-[11px] text-[#6E6A66] mt-0.5">
            {hint ??
              (isRtl
                ? 'أضف صور وفيديوهات. هتتعرض واحدة ورا التانية بنفس الترتيب.'
                : 'Add images and videos. They show one after another in this order.')}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setSelected([]);
              setPickerOpen(true);
            }}
            className="h-9 px-3 rounded-lg border border-[#0C141C]/15 bg-white text-xs font-medium text-[#0C141C] hover:border-[#E0AC3E] transition-colors inline-flex items-center gap-1.5"
          >
            <ImageIcon className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>{isRtl ? 'المكتبة' : 'Library'}</span>
          </button>
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
            className="h-9 px-3 rounded-lg bg-[#0C141C] text-white text-xs font-medium hover:bg-[#1E2B38] disabled:opacity-50 transition-colors inline-flex items-center gap-1.5"
          >
            <Upload className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>
              {uploading
                ? isRtl
                  ? `جاري الرفع ${progress}`
                  : `Uploading ${progress}`
                : isRtl
                  ? 'رفع ملفات'
                  : 'Upload files'}
            </span>
          </button>
          <input
            ref={fileRef}
            type="file"
            multiple
            accept={accept}
            className="hidden"
            onChange={handleFiles}
          />
        </div>
      </div>

      {values.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#0C141C]/20 bg-white/60 px-4 py-6 text-center text-xs text-[#6E6A66]">
          {isRtl
            ? 'مفيش صور أو فيديوهات لسه. اضغط «رفع ملفات» أو «المكتبة».'
            : 'No images or videos yet. Use "Upload files" or "Library".'}
        </div>
      ) : (
        <div className="space-y-2">
          {values.map((url, index) => {
            const video = url.trim() !== '' && isVideoUrl(url);
            return (
              <div
                key={`${index}-${url.slice(0, 32)}`}
                className="flex flex-col sm:flex-row gap-2 sm:items-center p-2.5 rounded-xl bg-white border border-[#0C141C]/10"
              >
                <div className="relative w-20 h-14 rounded-lg overflow-hidden bg-[#F2F2F2] border border-[#0C141C]/10 shrink-0 flex items-center justify-center">
                  {url.trim() ? (
                    <MediaThumb src={url} alt={`${label} ${index + 1}`} className="w-full h-full object-cover" />
                  ) : (
                    <ImageIcon className="w-5 h-5 text-[#6E6A66]" strokeWidth={1.5} />
                  )}
                  <span className="absolute top-1 start-1 px-1.5 py-0.5 rounded bg-[#05090D]/75 text-white text-[9px] font-semibold inline-flex items-center gap-1">
                    {video ? <Film className="w-2.5 h-2.5" /> : <ImageIcon className="w-2.5 h-2.5" />}
                    {video ? (isRtl ? 'فيديو' : 'Video') : isRtl ? 'صورة' : 'Image'}
                  </span>
                </div>

                <div className="flex-1 min-w-0 flex items-center gap-2">
                  <span className="w-5 text-[11px] font-semibold text-[#6E6A66] tabular-nums shrink-0">
                    {index + 1}
                  </span>
                  <input
                    type="text"
                    dir="ltr"
                    value={url}
                    onChange={(e) => updateAt(index, e.target.value)}
                    placeholder="https://... or /src/assets/..."
                    className="flex-1 min-w-0 h-9 px-3 rounded-lg bg-white border border-[#0C141C]/15 text-xs text-[#0C141C] focus:outline-none focus:border-[#E0AC3E]"
                  />
                </div>

                <div className="flex items-center gap-1 shrink-0 self-end sm:self-auto">
                  <button
                    type="button"
                    onClick={() => move(index, -1)}
                    disabled={index === 0}
                    aria-label={isRtl ? 'تحريك لأعلى' : 'Move up'}
                    className="w-8 h-8 rounded-lg border border-[#0C141C]/15 inline-flex items-center justify-center text-[#0C141C] hover:border-[#E0AC3E] disabled:opacity-35"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(index, 1)}
                    disabled={index === values.length - 1}
                    aria-label={isRtl ? 'تحريك لأسفل' : 'Move down'}
                    className="w-8 h-8 rounded-lg border border-[#0C141C]/15 inline-flex items-center justify-center text-[#0C141C] hover:border-[#E0AC3E] disabled:opacity-35"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeAt(index)}
                    aria-label={isRtl ? 'حذف' : 'Remove'}
                    className="w-8 h-8 rounded-lg text-[#9E2A2B] hover:bg-[#9E2A2B]/10 inline-flex items-center justify-center"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {error && <p className="text-xs text-[#9E2A2B] whitespace-pre-wrap">{error}</p>}

      {pickerOpen && (
        <div
          className="fixed inset-0 z-[70] bg-[#05090D]/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPickerOpen(false)}
        >
          <div
            className="w-full max-w-3xl max-h-[80vh] bg-[#FFFFFF] rounded-2xl border border-[#0C141C]/10 flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-white border-b border-[#0C141C]/10 flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-[#0C141C]">
                {isRtl ? 'اختر من المكتبة (ممكن تختار أكثر من ملف)' : 'Choose from Media Library (multi-select)'}
              </h3>
              <div className="flex items-center gap-2">
                <TypeFilterTabs
                  value={typeFilter}
                  onChange={setTypeFilter}
                  isRtl={isRtl}
                  allowVideo={allowVideo}
                />
                <button
                  type="button"
                  onClick={() => setPickerOpen(false)}
                  aria-label={isRtl ? 'إغلاق' : 'Close'}
                  className="w-8 h-8 rounded-full hover:bg-[#0C141C]/[0.06] inline-flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {libraryItems.map((item) => {
                const video = isVideoUrl(item.url);
                const active = selected.includes(item.url);
                const alreadyAdded = values.includes(item.url);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleSelected(item.url)}
                    className={`group relative rounded-xl overflow-hidden border text-start bg-white transition-all ${
                      active
                        ? 'border-[#E0AC3E] ring-2 ring-[#E0AC3E]/30'
                        : 'border-[#0C141C]/10 hover:border-[#0C141C]/40'
                    }`}
                  >
                    <div className="relative aspect-[4/3] bg-[#F2F2F2] overflow-hidden">
                      <MediaThumb
                        src={item.url}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      {video && (
                        <span className="absolute bottom-1.5 start-1.5 px-1.5 py-0.5 rounded bg-[#05090D]/75 text-white text-[9px] font-semibold inline-flex items-center gap-1">
                          <Film className="w-2.5 h-2.5" />
                          {isRtl ? 'فيديو' : 'Video'}
                        </span>
                      )}
                      {active && (
                        <span className="absolute top-1.5 end-1.5 w-6 h-6 rounded-full bg-[#E0AC3E] text-[#05090D] inline-flex items-center justify-center">
                          <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                        </span>
                      )}
                      {alreadyAdded && !active && (
                        <span className="absolute top-1.5 end-1.5 px-1.5 py-0.5 rounded bg-[#0C141C]/80 text-white text-[9px] font-semibold">
                          {isRtl ? 'مضاف' : 'Added'}
                        </span>
                      )}
                    </div>
                    <p className="px-2.5 py-2 text-[11px] font-medium text-[#0C141C] truncate">
                      {item.title}
                    </p>
                  </button>
                );
              })}
              {libraryItems.length === 0 && (
                <p className="col-span-full text-center text-xs text-[#6E6A66] py-8">
                  {isRtl ? 'لا توجد ملفات في المكتبة.' : 'No media in the library yet.'}
                </p>
              )}
            </div>

            <div className="px-6 py-4 bg-white border-t border-[#0C141C]/10 flex items-center justify-between gap-3">
              <span className="text-xs text-[#6E6A66]">
                {isRtl ? `تم اختيار ${selected.length}` : `${selected.length} selected`}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPickerOpen(false)}
                  className="h-9 px-4 rounded-full border border-[#0C141C]/15 text-xs font-medium text-[#0C141C]"
                >
                  {isRtl ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="button"
                  disabled={selected.length === 0}
                  onClick={confirmLibrary}
                  className="h-9 px-5 rounded-full bg-[#E0AC3E] text-[#05090D] text-xs font-semibold disabled:opacity-50 inline-flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{isRtl ? 'إضافة المختار' : 'Add selected'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
