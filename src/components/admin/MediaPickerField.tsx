import { useMemo, useRef, useState } from 'react';
import { Film, Image as ImageIcon, Upload, X } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { isSafeMediaUrl } from '../../services/cmsApi';
import { MediaThumb } from '../MediaThumb';
import { isVideoUrl } from '../../utils/media';

interface MediaPickerFieldProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  isRtl: boolean;
  category?: 'hero' | 'watch' | 'ring' | 'accessory' | 'editorial' | 'uploaded';
  /** Allow choosing/uploading videos. Defaults to true. */
  allowVideo?: boolean;
}

export const MEDIA_ACCEPT_IMAGES = 'image/png,image/jpeg,image/webp,image/gif';
export const MEDIA_ACCEPT_VIDEOS = 'video/mp4,video/webm,video/ogg,.mp4,.webm,.ogg';

export function MediaPickerField({
  label,
  value,
  onChange,
  isRtl,
  category = 'editorial',
  allowVideo = true,
}: MediaPickerFieldProps) {
  const { cms, uploadMediaFile } = useCms();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState<'all' | 'image' | 'video'>('all');
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    try {
      const uploaded = await uploadMediaFile(file, file.name.replace(/\.[^/.]+$/, ''), category);
      onChange(uploaded.url);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : isRtl ? 'فشل الرفع' : 'Upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const hasValidPreview = isSafeMediaUrl(value);
  const previewIsVideo = hasValidPreview && isVideoUrl(value);

  const libraryItems = useMemo(
    () =>
      cms.media.filter((item) => {
        if (typeFilter === 'all') return true;
        const video = isVideoUrl(item.url);
        return typeFilter === 'video' ? video : !video;
      }),
    [cms.media, typeFilter]
  );

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-[#0C141C]">{label}</label>
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <div className="relative w-20 h-14 rounded-lg overflow-hidden bg-[#F2F2F2] border border-[#0C141C]/10 shrink-0 flex items-center justify-center">
          {hasValidPreview ? (
            previewIsVideo ? (
              <video
                src={value}
                muted
                loop
                playsInline
                autoPlay
                preload="metadata"
                className="w-full h-full object-cover"
              />
            ) : (
              <img src={value} alt={label} className="w-full h-full object-cover" />
            )
          ) : (
            <ImageIcon className="w-5 h-5 text-[#6E6A66]" strokeWidth={1.5} />
          )}
          {previewIsVideo && (
            <span className="absolute bottom-1 start-1 px-1.5 py-0.5 rounded bg-[#05090D]/75 text-white text-[9px] font-semibold">
              {isRtl ? 'فيديو' : 'Video'}
            </span>
          )}
        </div>

        <input
          type="text"
          dir="ltr"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://... or /src/assets/images/..."
          className="flex-1 h-10 px-3 rounded-lg bg-white border border-[#0C141C]/15 text-xs text-[#0C141C] focus:outline-none focus:border-[#E0AC3E]"
        />

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="h-10 px-3 rounded-lg border border-[#0C141C]/15 bg-white text-xs font-medium text-[#0C141C] hover:border-[#E0AC3E] transition-colors inline-flex items-center gap-1.5"
          >
            <ImageIcon className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>{isRtl ? 'المكتبة' : 'Library'}</span>
          </button>

          <button
            type="button"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
            className="h-10 px-3 rounded-lg bg-[#0C141C] text-white text-xs font-medium hover:bg-[#1E2B38] disabled:opacity-50 transition-colors inline-flex items-center gap-1.5"
          >
            <Upload className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>{uploading ? '...' : isRtl ? 'رفع' : 'Upload'}</span>
          </button>

          <input
            ref={fileRef}
            type="file"
            accept={allowVideo ? `${MEDIA_ACCEPT_IMAGES},${MEDIA_ACCEPT_VIDEOS}` : MEDIA_ACCEPT_IMAGES}
            className="hidden"
            onChange={handleFile}
          />
        </div>
      </div>

      {uploadError && <p className="text-xs text-[#9E2A2B]">{uploadError}</p>}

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
                {isRtl ? 'اختر من المكتبة' : 'Choose from Media Library'}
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
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onChange(item.url);
                      setPickerOpen(false);
                    }}
                    className={`group rounded-xl overflow-hidden border text-start bg-white transition-all ${
                      value === item.url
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
          </div>
        </div>
      )}
    </div>
  );
}

export function TypeFilterTabs({
  value,
  onChange,
  isRtl,
  allowVideo,
}: {
  value: 'all' | 'image' | 'video';
  onChange: (next: 'all' | 'image' | 'video') => void;
  isRtl: boolean;
  allowVideo: boolean;
}) {
  if (!allowVideo) return null;
  const tabs: Array<{ key: 'all' | 'image' | 'video'; ar: string; en: string }> = [
    { key: 'all', ar: 'الكل', en: 'All' },
    { key: 'image', ar: 'صور', en: 'Images' },
    { key: 'video', ar: 'فيديوهات', en: 'Videos' },
  ];
  return (
    <div className="inline-flex rounded-lg border border-[#0C141C]/10 bg-[#F2F2F2] p-0.5">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          type="button"
          onClick={() => onChange(tab.key)}
          className={`h-7 px-2.5 rounded-md text-[11px] font-medium transition-colors ${
            value === tab.key ? 'bg-white text-[#0C141C] shadow-sm' : 'text-[#6E6A66] hover:text-[#0C141C]'
          }`}
        >
          {isRtl ? tab.ar : tab.en}
        </button>
      ))}
    </div>
  );
}
