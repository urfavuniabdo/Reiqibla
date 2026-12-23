import { useEffect, useRef, useState } from 'react';
import { isVideoUrl } from '../utils/media';

interface MediaCycleProps {
  sources: string[];
  alt: string;
  paused?: boolean;
  loading?: 'eager' | 'lazy';
  objectPosition?: string;
  kenburns?: boolean;
  intervalMs?: number;
  className?: string;
}

/**
 * Shows one media item at a time, filling its positioned parent.
 * Images advance after a few seconds; videos play to the end.
 * With more than one item, the items appear one after another.
 */
export function MediaCycle({
  sources,
  alt,
  paused = false,
  loading = 'lazy',
  objectPosition = 'object-center',
  kenburns = false,
  intervalMs = 5000,
  className = '',
}: MediaCycleProps) {
  const list = sources.map((item) => item.trim()).filter(Boolean);
  const listKey = list.join('|');
  const count = list.length;
  const [index, setIndex] = useState(0);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    setIndex(0);
  }, [listKey]);

  const safeIndex = count > 0 ? index % count : 0;
  const current = count > 0 ? list[safeIndex] : '';
  const isVideo = isVideoUrl(current);

  const advance = () => setIndex((prev) => (count > 1 ? (prev + 1) % count : prev));

  // Images stay for a few seconds, then the next item appears.
  useEffect(() => {
    if (!current || isVideo || paused || count < 2) return;
    const timer = window.setTimeout(advance, intervalMs);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, isVideo, paused, count, intervalMs]);

  // Keep the video in sync with the pause button and with the active item.
  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (paused) {
      el.pause();
    } else {
      void el.play().catch(() => {
        // Autoplay can be blocked; the poster/first frame stays visible.
      });
    }
  }, [paused, current, isVideo]);

  if (!current) return null;

  if (isVideo) {
    return (
      <video
        key={current}
        ref={videoRef}
        src={current}
        muted
        loop={count === 1}
        playsInline
        autoPlay={!paused}
        preload="metadata"
        aria-label={alt}
        data-paused={paused ? 'true' : 'false'}
        onEnded={count > 1 ? advance : undefined}
        className={`media-fade-in absolute inset-0 w-full h-full object-cover ${objectPosition} ${className}`}
      />
    );
  }

  return (
    <img
      key={current}
      src={current}
      alt={alt}
      loading={loading}
      data-paused={paused ? 'true' : 'false'}
      className={`media-fade-in absolute inset-0 w-full h-full object-cover ${objectPosition} ${
        kenburns ? 'ambient-kenburns' : ''
      } ${className}`}
    />
  );
}
