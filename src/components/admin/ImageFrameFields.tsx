interface ImageFrameFieldsProps {
  isRtl: boolean;
  focusX: number;
  focusY: number;
  zoom: number;
  /** Optional scrim opacity, 0-100. Shown only when the caller passes onOverlayChange. */
  overlayOpacity?: number;
  onFocusXChange: (value: number) => void;
  onFocusYChange: (value: number) => void;
  onZoomChange: (value: number) => void;
  onOverlayChange?: (value: number) => void;
  onReset?: () => void;
}

/**
 * Full image framing controls for the admin editors:
 * move the picture right/left, up/down, zoom in/out, and clear the dark/white scrim.
 */
export function ImageFrameFields({
  isRtl,
  focusX,
  focusY,
  zoom,
  overlayOpacity,
  onFocusXChange,
  onFocusYChange,
  onZoomChange,
  onOverlayChange,
  onReset,
}: ImageFrameFieldsProps) {
  const sliderCls = 'w-full accent-[#E0AC3E]';
  const labelCls = 'flex items-center justify-between text-xs font-medium mb-1';

  return (
    <div className="p-4 rounded-xl bg-white border border-[#0C141C]/10 space-y-4" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold text-[#0C141C]">
          {isRtl ? 'تحكم الصورة: المكان والزوم والإضاءة' : 'Image controls: position, zoom and clarity'}
        </p>
        {onReset && (
          <button
            type="button"
            onClick={onReset}
            className="text-[11px] font-medium text-[#A9761C] hover:underline"
          >
            {isRtl ? 'إعادة ضبط' : 'Reset'}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>
            <span>{isRtl ? 'الموضع الأفقي (يمين / شمال)' : 'Horizontal position (right / left)'}</span>
            <span className="tabular-nums text-[#6E6A66]">{Math.round(focusX)}%</span>
          </label>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={focusX}
            onChange={(e) => onFocusXChange(Number(e.target.value))}
            className={sliderCls}
            aria-label={isRtl ? 'الموضع الأفقي للصورة' : 'Image horizontal position'}
          />
        </div>
        <div>
          <label className={labelCls}>
            <span>{isRtl ? 'الموضع الرأسي (أعلى / أسفل)' : 'Vertical position (top / bottom)'}</span>
            <span className="tabular-nums text-[#6E6A66]">{Math.round(focusY)}%</span>
          </label>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={focusY}
            onChange={(e) => onFocusYChange(Number(e.target.value))}
            className={sliderCls}
            aria-label={isRtl ? 'الموضع الرأسي للصورة' : 'Image vertical position'}
          />
        </div>
        <div>
          <label className={labelCls}>
            <span>{isRtl ? 'الزوم (تكبير / تصغير)' : 'Zoom (in / out)'}</span>
            <span className="tabular-nums text-[#6E6A66]">{zoom.toFixed(2)}×</span>
          </label>
          <input
            type="range"
            min={1}
            max={3}
            step={0.05}
            value={zoom}
            onChange={(e) => onZoomChange(Number(e.target.value))}
            className={sliderCls}
            aria-label={isRtl ? 'زوم الصورة' : 'Image zoom'}
          />
        </div>
        {onOverlayChange && typeof overlayOpacity === 'number' && (
          <div>
            <label className={labelCls}>
              <span>{isRtl ? 'تعتيم / تغطية الصورة' : 'Image scrim (dimming)'}</span>
              <span className="tabular-nums text-[#6E6A66]">{Math.round(overlayOpacity)}%</span>
            </label>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={overlayOpacity}
              onChange={(e) => onOverlayChange(Number(e.target.value))}
              className={sliderCls}
              aria-label={isRtl ? 'تعتيم الصورة' : 'Image scrim opacity'}
            />
            <p className="mt-1 text-[10.5px] text-[#6E6A66] leading-relaxed">
              {isRtl
                ? '0% = الصورة صافية بدون تغطية، 100% = التغطية الحالية.'
                : '0% = clear image with no scrim, 100% = current scrim.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
