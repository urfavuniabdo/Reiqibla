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
      <video
        src={src}
        muted
        loop
        playsInline
        autoPlay
        preload="metadata"
        aria-label={alt}
        data-mobile-fit="contain"
        style={style}
        className={className}
      />
    );
  }
  return <img src={src} alt={alt} loading={loading} data-mobile-fit="contain" style={style} className={className} />;
}
