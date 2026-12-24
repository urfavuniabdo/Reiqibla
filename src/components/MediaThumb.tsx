import type { CSSProperties } from 'react';
import { isVideoUrl } from '../utils/media';

interface MediaThumbProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
  style?: CSSProperties;
}

/** Small preview for cards and admin lists. Shows images and videos. */
export function MediaThumb({ src, alt, className = '', loading = 'lazy', style }: MediaThumbProps) {
  if (!src) return null;
  if (isVideoUrl(src)) {
    return (
      <span className="relative block w-full h-full">
        <video
          src={src}
          muted
          loop
          playsInline
          autoPlay
          preload="metadata"
          aria-label={alt}
          style={style}
          className={className}
        />
        <span aria-hidden="true" className="absolute inset-0 pointer-events-none bg-[#05090D]/[0.18]" />
      </span>
    );
  }
  return (
    <span className="relative block w-full h-full">
      <img src={src} alt={alt} loading={loading} style={style} className={className} />
      <span aria-hidden="true" className="absolute inset-0 pointer-events-none bg-[#05090D]/[0.18]" />
    </span>
  );
}
