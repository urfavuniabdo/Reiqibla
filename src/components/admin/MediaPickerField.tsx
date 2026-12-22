import { useRef, useState } from 'react';
import { Image as ImageIcon, Upload, X } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { isSafeMediaUrl } from '../../services/cmsApi';

interface MediaPickerFieldProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  isRtl: boolean;
  category?: 'hero' | 'watch' | 'ring' | 'accessory' | 'editorial' | 'uploaded';
}

export function MediaPickerField({
  label,
  value,
  onChange,
  isRtl,
  category = 'editorial',
}: MediaPickerFieldProps) {
  const { cms, uploadMediaFile } = useCms();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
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
      setUploadError(err instanceof Error ? err.message : isRtl ? 'فشل رفع الصورة' : 'Upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const hasValidPreview = isSafeMediaUrl(value);

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-[#0C141C]">{label}</label>
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <div className="w-20 h-14 rounded-lg overflow-hidden bg-[#F2F2F2] border border-[#0C141C]/10 shrink-0 flex items-center justify-center">
          {hasValidPreview ? (
            <img src={value} alt={label} className="w-full h-full object-cover" />
          ) : (
            <ImageIcon className="w-5 h-5 text-[#6E6A66]" strokeWidth={1.5} />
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
            accept="image/png,image/jpeg,image/webp,image/gif"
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
            <div className="px-6 py-4 bg-white border-b border-[#0C141C]/10 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#0C141C]">
                {isRtl ? 'اختر صورة من المكتبة' : 'Choose from Media Library'}
              </h3>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                aria-label={isRtl ? 'إغلاق' : 'Close'}
                className="w-8 h-8 rounded-full hover:bg-[#0C141C]/[0.06] inline-flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {cms.media.map((item) => (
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
                  <div className="aspect-[4/3] bg-[#F2F2F2] overflow-hidden">
                    <img
                      src={item.url}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <p className="px-2.5 py-2 text-[11px] font-medium text-[#0C141C] truncate">
                    {item.title}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
