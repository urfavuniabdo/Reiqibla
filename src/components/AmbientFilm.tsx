import type { CSSProperties } from 'react';
import { MediaCycle } from './MediaCycle';
import { mediaListFrom } from '../utils/media';
import { clampNumber } from '../utils/imageFrame';
import { dimStyle } from '../utils/dimming';

interface AmbientFilmProps {
  sectionKey?: string;
  src?: string;
  /** Optional list of images/videos. They show one after another. */
  sources?: string[];
  alt: string;
  tone?: 'dark' | 'light';
  className?: string;
  children?: React.ReactNode;
  overlayClassName?: string;
  objectPosition?: string;
  coverVideoMark?: boolean;
  /** Image framing controls from the CMS: horizontal focus 0-100. */
  focusX?: number;
  /** Image framing controls from the CMS: vertical focus 0-100. */
  focusY?: number;
  /** Image zoom scale (1 = normal). */
  zoom?: number;
  /** Opacity of the readability scrim, 0-1. */
  overlayOpacity?: number;
  /** Darkening layer over the image/video, 0-100 (0 = clear, 100 = solid black). Replaces the default dark scrim. */
  dim?: number;
  loading?: 'eager' | 'lazy';
}

/**
 * Cinematic ambient motion frame replacing heavy/fragile external videos.
 * Uses GPU-composited slow-motion Ken Burns drift and an understated golden light sweep.
 * Supports one or many images/videos.
 */
export function AmbientFilm({
  sectionKey,
  src,
  sources,
  alt,
  tone = 'dark',
  className = '',
  children,
  overlayClassName,
  objectPosition = 'object-center',
  coverVideoMark = false,
  focusX,
  focusY,
  zoom,
  overlayOpacity = 1,
  dim,
  loading = 'eager',
}: AmbientFilmProps) {
  const media = mediaListFrom(src, sources);

  const defaultOverlay =
    tone === 'dark'
      ? 'bg-gradient-to-b from-[#05090D]/72 via-[#05090D]/56 to-[#05090D]/84'
      : 'bg-gradient-to-b from-[#FFFFFF]/65 via-transparent to-[#FFFFFF]/55';

  const frameStyle: CSSProperties = {};
  if (typeof focusX === 'number' || typeof focusY === 'number') {
    const x = clampNumber(focusX ?? 50, 0, 100);
    const y = clampNumber(focusY ?? 50, 0, 100);
    frameStyle.objectPosition = `${x}% ${y}%`;
  }
  // Zoom wraps the media, so the Ken Burns animation keeps working inside the zoom.
  const zoomStyle: CSSProperties | undefined =
    typeof zoom === 'number' && zoom > 1 ? { transform: `scale(${clampNumber(zoom, 1, 4)})` } : undefined;

  return (
    <div
      data-cms-section={sectionKey}
      className={`relative w-full overflow-hidden ${
        tone === 'dark' ? 'bg-[#05090D] text-white' : 'bg-[#FFFFFF] text-[#0C141C]'
      } ${className}`}
    >
      <div className="absolute inset-0" style={zoomStyle}>
        <MediaCycle
          sources={media}
          alt={alt}
          loading={loading}
          objectPosition={objectPosition}
          coverVideoMark={coverVideoMark}
          style={frameStyle}
          kenburns
        />
      </div>

      {/* Subtle golden atmospheric sweep */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none ambient-light-sweep" />

      {/* Editorial readability scrim */}
      {typeof dim === 'number' ? (
        <>
          {overlayClassName && (
            <div
              aria-hidden="true"
              className={`absolute inset-0 z-[5] pointer-events-none ${overlayClassName}`}
            />
          )}
          {dim > 0 && (
            <div
              aria-hidden="true"
              style={dimStyle(dim)}
              className="absolute inset-0 z-[6] pointer-events-none bg-[#05090D]"
            />
          )}
        </>
      ) : (
        <div
          aria-hidden="true"
          style={overlayOpacity !== 1 ? { opacity: clampNumber(overlayOpacity, 0, 1) } : undefined}
          className={`absolute inset-0 z-[5] pointer-events-none ${overlayClassName ?? defaultOverlay}`}
        />
      )}

      {/* Slot for real HTML typography & CTAs */}
      <div className="relative z-10 w-full h-full">{children}</div>
    </div>
  );
}
