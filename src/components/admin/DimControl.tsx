import { clampDim } from '../../utils/dimming';

interface DimControlProps {
  isRtl: boolean;
  value: number;
  onChange: (value: number) => void;
  label?: string;
  hint?: string;
  /** Hide the helper line for dense lists. */
  compact?: boolean;
  className?: string;
}

/**
 * Slider for the darkening layer over an image, video or section.
 * 0% = clear media, 100% = solid black.
 */
export function DimControl({ isRtl, value, onChange, label, hint, compact = false, className = '' }: DimControlProps) {
  const percent = clampDim(value);
  const title = label ?? (isRtl ? 'درجة التعتيم' : 'Dimming');
  const help =
    hint ??
    (isRtl
      ? '0% = صورة/فيديو بدون تعتيم، 100% = تعتيم كامل (أسود).'
      : '0% = clear image/video, 100% = fully dark (black).');

  return (
    <div className={className}>
      <label className="flex items-center justify-between gap-3 text-xs font-medium mb-1">
        <span>{title}</span>
        <span className="tabular-nums text-[#6E6A66]">{percent}%</span>
      </label>
      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={percent}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[#E0AC3E]"
        aria-label={title}
      />
      {!compact && <p className="mt-1 text-[10.5px] text-[#6E6A66] leading-relaxed">{help}</p>}
    </div>
  );
}
