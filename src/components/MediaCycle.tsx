import { useCallback, useEffect, useRef, useState } from 'react';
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
  /** Mobile framing is content-first by default; ambient backgrounds can opt back into cover. */
  mobileFit?: 'cover' | 'contain';
  /** Inline framing styles (object-position and zoom scale). */
  style?: CSSProperties;
}

const CROSSFADE_MS = 900;

/** Shows media in sequence, overlapping the outgoing and incoming items during transitions. */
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
  mobileFit = 'contain',
  style,
}: MediaCycleProps) {
  const list = sources.map((item) => item.trim()).filter(Boolean);
  const listKey = list.join('|');
  const count = list.length;
  const [index, setIndex] = useState(0);
  const [incomingIndex, setIncomingIndex] = useState<number | null>(null);
  const transitioning = useRef(false);
  const finishTimer = useRef<number | null>(null);
  const activeVideo = useRef<HTMLVideoElement | null>(null);
  const incomingVideo = useRef<HTMLVideoElement | null>(null);
  const safeIndex = count > 0 ? index % count : 0;
  const current = count > 0 ? list[safeIndex] : '';
  const fitClass = fit === 'contain' ? 'object-contain' : 'object-cover';

  const beginTransition = useCallback(() => {
    if (count < 2 || transitioning.current) return;
    transitioning.current = true;
    const next = (safeIndex + 1) % count;
    setIncomingIndex(next);
    finishTimer.current = window.setTimeout(() => {
      setIndex(next);
      setIncomingIndex(null);
      transitioning.current = false;
      finishTimer.current = null;
    }, CROSSFADE_MS);
  }, [count, safeIndex]);

  useEffect(() => {
    setIndex(0);
    setIncomingIndex(null);
    transitioning.current = false;
    if (finishTimer.current !== null) window.clearTimeout(finishTimer.current);
  }, [listKey]);

  useEffect(() => {
    if (!current || isVideoUrl(current) || paused || count < 2) return;
    const timer = window.setTimeout(beginTransition, Math.max(0, intervalMs - CROSSFADE_MS));
    return () => window.clearTimeout(timer);
  }, [current, paused, count, intervalMs, beginTransition]);

  useEffect(() => {
    for (const el of [activeVideo.current, incomingVideo.current]) {
      if (!el) continue;
      if (paused) el.pause();
      else void el.play().catch(() => {});
    }
  }, [paused, current, incomingIndex]);

  useEffect(() => () => {
    if (finishTimer.current !== null) window.clearTimeout(finishTimer.current);
  }, []);

  if (!current) return null;

  const renderItem = (src: string, key: string, incoming: boolean) => {
    const video = isVideoUrl(src);
    const classNames = `absolute inset-0 w-full h-full ${fitClass} ${objectPosition} ${className} transition-opacity duration-[900ms] ease-in-out ${incoming ? 'opacity-100 media-crossfade-in' : 'opacity-0'}`;
    const itemStyle = { ...style, zIndex: incoming ? 2 : 1 };
    if (video) {
      return (
        <video
          key={key}
          ref={incoming ? incomingVideo : activeVideo}
          src={src}
          muted
          loop={count === 1}
          playsInline
          autoPlay={!paused}
          preload="auto"
          aria-label={alt}
          data-paused={paused ? 'true' : 'false'}
          data-mobile-fit={mobileFit}
          onTimeUpdate={incoming ? undefined : (event) => {
            const el = event.currentTarget;
            if (count > 1 && Number.isFinite(el.duration) && el.duration - el.currentTime <= CROSSFADE_MS / 1000) beginTransition();
          }}
          onEnded={count > 1 && !incoming ? beginTransition : undefined}
          onError={count > 1 && !incoming ? beginTransition : undefined}
          style={{ ...itemStyle, opacity: incoming ? 1 : incomingIndex === null ? 1 : 0 }}
          className={classNames}
        />
      );
    }
    return (
      <img
        key={key}
        src={src}
        alt={alt}
        loading={loading}
        data-paused={paused ? 'true' : 'false'}
        data-mobile-fit={mobileFit}
        onError={count > 1 && !incoming ? beginTransition : undefined}
        style={{ ...itemStyle, opacity: incoming ? 1 : incomingIndex === null ? 1 : 0 }}
        className={`${classNames} ${kenburns ? 'ambient-kenburns' : ''}`}
      />
    );
  };

  return (
    <>
      {renderItem(current, current, false)}
      {incomingIndex !== null && renderItem(list[incomingIndex], list[incomingIndex], true)}
    </>
  );
}
