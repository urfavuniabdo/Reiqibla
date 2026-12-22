import { useState } from 'react';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  tintClass?: string;
  cutoutPadding?: string;
  variant?: 'editorial' | 'png-cutout';
  tone?: 'light' | 'dark';
  loading?: 'lazy' | 'eager';
}

/**
 * Resilient media wrapper following Zero-Broken-Image policy.
 * Supports full-bleed conceptual photography with optional atmospheric finish tint classes.
 */
export function SmartImage({
  src,
  alt,
  className = '',
  imgClassName = '',
  tintClass = '',
  cutoutPadding = 'p-6 md:p-8',
  variant = 'editorial',
  tone = 'light',
  loading = 'lazy',
}: SmartImageProps) {
  const [failed, setFailed] = useState(false);

  const isCutout = variant === 'png-cutout';
  const bgClass = tone === 'dark' ? 'bg-[#0C141C]' : 'bg-[#F2EDE3]';

  if (failed) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center overflow-hidden ${bgClass} ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="h-10 w-10 rounded-full border border-[#C89E46]/40 flex items-center justify-center mb-3">
          <span className="text-[#C89E46] font-semibold text-sm">Q</span>
        </div>
        <span className={`text-xs text-center px-6 ${tone === 'dark' ? 'text-white/70' : 'text-[#565F67]'}`}>
          {alt}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden ${bgClass} ${className}`}>
      <img
        src={src}
        alt={alt}
        loading={loading}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={
          isCutout
            ? `w-full h-full object-contain ${cutoutPadding} ${tintClass} transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${imgClassName}`
            : `w-full h-full object-cover ${tintClass} transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${imgClassName}`
        }
      />
    </div>
  );
}
