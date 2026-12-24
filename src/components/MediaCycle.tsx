import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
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
  /** cover fills the frame and may crop; contain shows the whole image/video. */
  fit?: 'cover' | 'contain';
  /** Inline framing styles (object-position and zoom scale). */
  style?: CSSProperties;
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
  fit = 'cover',
  style,
}: MediaCycleProps) {
  const list = sources.map((item) => item.trim()).filter(Boolean);
  const listKey = list.join('|');
  const count = list.length;
  const [index, setIndex] = useState(0);
  const [videoDuration, setVideoDuration] = useState(0);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    setIndex(0);
  }, [listKey]);

  const safeIndex = count > 0 ? index % count : 0;
  const current = count > 0 ? list[safeIndex] : '';
  const isVideo = isVideoUrl(current);
  const fitClass = fit === 'contain' ? 'object-contain' : 'object-cover';

  const advance = () => setIndex((prev) => (count > 1 ? (prev + 1) % count : prev));

  // Images stay for a few seconds, then the next item appears.
  useEffect(() => {
    if (!current || isVideo || paused || count < 2) return;
    const timer = window.setTimeout(advance, intervalMs);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, isVideo, paused, count, intervalMs]);

  // Safety net for videos: if "ended" never fires (stall or decode issue), move to the next item.
  useEffect(() => {
    setVideoDuration(0);
    if (!current || !isVideo || paused || count < 2) return;
    // Wait for loadedmetadata before starting the watchdog; fall back to a fixed cap after a while.
    const timer = window.setTimeout(
      () => {
        const el = videoRef.current;
        if (!el) return;
        if (el.ended || (Number.isFinite(el.duration) && el.currentTime >= el.duration - 0.25)) {
          advance();
          return;
        }
        advance();
      },
      videoDuration > 0 ? videoDuration * 1000 + 4000 : 30000
    );
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, isVideo, paused, count, videoDuration]);

  // Keep the video in sync with the pause button and with the active item.
  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (paused) {
      el.pause();
      return;
    }
    const tryPlay = () => {
      void el.play().catch(() => {
        // Autoplay can be blocked; the poster/first frame stays visible.
      });
    };
    tryPlay();
    el.addEventListener('canplay', tryPlay);
    return () => el.removeEventListener('canplay', tryPlay);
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
        preload="auto"
        aria-label={alt}
        data-paused={paused ? 'true' : 'false'}
        onLoadedMetadata={(e) => {
          const duration = e.currentTarget.duration;
          setVideoDuration(Number.isFinite(duration) ? duration : 0);
        }}
        onEnded={count > 1 ? advance : undefined}
        onError={count > 1 ? advance : undefined}
        style={style}
        className={`media-fade-in absolute inset-0 w-full h-full ${fitClass} ${objectPosition} ${className}`}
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
      onError={count > 1 ? advance : undefined}
      style={style}
      className={`media-fade-in absolute inset-0 w-full h-full ${fitClass} ${objectPosition} ${
        kenburns ? 'ambient-kenburns' : ''
      } ${className}`}
    />
  );
}
