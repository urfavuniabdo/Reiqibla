import { MediaCycle } from './MediaCycle';
import { mediaListFrom } from '../utils/media';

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
  loading = 'eager',
}: AmbientFilmProps) {
  const media = mediaListFrom(src, sources);

  const defaultOverlay =
    tone === 'dark'
      ? 'bg-gradient-to-b from-[#05090D]/55 via-[#05090D]/20 to-[#05090D]/75'
      : 'bg-gradient-to-b from-[#FFFFFF]/65 via-transparent to-[#FFFFFF]/55';

  return (
    <div
      data-cms-section={sectionKey}
      className={`relative w-full overflow-hidden ${
        tone === 'dark' ? 'bg-[#05090D] text-white' : 'bg-[#FFFFFF] text-[#0C141C]'
      } ${className}`}
    >
      <MediaCycle
        sources={media}
        alt={alt}
        loading={loading}
        objectPosition={objectPosition}
        kenburns
      />

      {/* Subtle golden atmospheric sweep */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none ambient-light-sweep" />

      {/* Editorial readability scrim */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 pointer-events-none ${overlayClassName ?? defaultOverlay}`}
      />

      {/* Slot for real HTML typography & CTAs */}
      <div className="relative z-10 w-full h-full">{children}</div>
    </div>
  );
}
