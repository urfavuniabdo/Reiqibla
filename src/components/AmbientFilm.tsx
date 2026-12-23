import { useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MediaCycle } from './MediaCycle';
import { mediaListFrom } from '../utils/media';

interface AmbientFilmProps {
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
  showControl?: boolean;
}

/**
 * Cinematic ambient motion frame replacing heavy/fragile external videos.
 * Uses GPU-composited slow-motion Ken Burns drift and an understated golden light sweep,
 * with an accessible Play/Pause toggle. Supports one or many images/videos.
 */
export function AmbientFilm({
  src,
  sources,
  alt,
  tone = 'dark',
  className = '',
  children,
  overlayClassName,
  objectPosition = 'object-center',
  loading = 'eager',
  showControl = true,
}: AmbientFilmProps) {
  const { ui } = useApp();
  const [paused, setPaused] = useState(false);
  const media = mediaListFrom(src, sources);

  const defaultOverlay =
    tone === 'dark'
      ? 'bg-gradient-to-b from-[#05090D]/55 via-[#05090D]/20 to-[#05090D]/75'
      : 'bg-gradient-to-b from-[#FFFFFF]/65 via-transparent to-[#FFFFFF]/55';

  return (
    <div
      className={`relative w-full overflow-hidden ${
        tone === 'dark' ? 'bg-[#05090D] text-white' : 'bg-[#FFFFFF] text-[#0C141C]'
      } ${className}`}
    >
      <MediaCycle
        sources={media}
        alt={alt}
        paused={paused}
        loading={loading}
        objectPosition={objectPosition}
        kenburns
      />

      {/* Subtle golden atmospheric sweep */}
      <div
        aria-hidden="true"
        data-paused={paused ? 'true' : 'false'}
        className="absolute inset-0 pointer-events-none ambient-light-sweep"
      />

      {/* Editorial readability scrim */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 pointer-events-none ${overlayClassName ?? defaultOverlay}`}
      />

      {/* Slot for real HTML typography & CTAs */}
      <div className="relative z-10 w-full h-full">{children}</div>

      {/* Discreet ambient film control */}
      {showControl && media.length > 0 && (
        <div className="absolute bottom-5 end-5 md:bottom-7 md:end-8 z-20">
          <button
            type="button"
            onClick={() => setPaused((prev) => !prev)}
            aria-label={paused ? ui.ambientFilm.play : ui.ambientFilm.pause}
            aria-pressed={paused}
            className={`pointer-events-auto w-9 h-9 rounded-full inline-flex items-center justify-center backdrop-blur-md transition-colors shrink-0 ${
              tone === 'dark'
                ? 'bg-white/12 text-white border border-white/20 hover:bg-white/22'
                : 'bg-[#0C141C]/8 text-[#0C141C] border border-[#0C141C]/15 hover:bg-[#0C141C]/14'
            }`}
          >
            {paused ? (
              <Play className="w-3.5 h-3.5 ms-0.5" fill="currentColor" aria-hidden="true" />
            ) : (
              <Pause className="w-3.5 h-3.5" fill="currentColor" aria-hidden="true" />
            )}
          </button>
        </div>
      )}
    </div>
  );
}
