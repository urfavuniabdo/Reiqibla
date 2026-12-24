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
  /** Default scrim for media not already covered by a CMS section overlay. */
  scrimOpacity?: number;
  /** Covers a baked-in top-left video mark. */
  coverVideoMark?: boolean;
  /** Inline framing styles (object-position and zoom scale). */
  style?: CSSProperties;
}

const CROSSFADE_MS = 900;

/** Displays media in sequence and overlaps each item with the next during transitions. */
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
  scrimOpacity = 0.18,
  coverVideoMark = false,
  style,
}: MediaCycleProps) {
  const list = sources.map((item) => item.trim()).filter(Boolean);
  const listKey = list.join('|');
  const count = list.length;
  const [index, setIndex] = useState(0);
  const [incomingIndex, setIncomingIndex] = useState<number | null>(null);
  const [videoDuration, setVideoDuration] = useState(0);
  const transitioning = useRef(false);
  const transitionTimer = useRef<number | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const incomingVideoRef = useRef<HTMLVideoElement | null>(null);
  const safeIndex = count > 0 ? index % count : 0;
  const current = count > 0 ? list[safeIndex] : '';
  const isVideo = isVideoUrl(current);
  const fitClass = fit === 'contain' ? 'object-contain' : 'object-cover';

  const beginTransition = useCallback(() => {
    if (count < 2 || transitioning.current) return;
    transitioning.current = true;
    const next = (safeIndex + 1) % count;
    setIncomingIndex(next);
    transitionTimer.current = window.setTimeout(() => {
      setIndex(next);
      setIncomingIndex(null);
      transitioning.current = false;
      transitionTimer.current = null;
    }, CROSSFADE_MS);
  }, [count, safeIndex]);

  useEffect(() => {
    setIndex(0);
    setIncomingIndex(null);
    transitioning.current = false;
    if (transitionTimer.current !== null) window.clearTimeout(transitionTimer.current);
  }, [listKey]);

  useEffect(() => {
    if (!current || isVideo || paused || count < 2) return;
    const timer = window.setTimeout(beginTransition, Math.max(0, intervalMs - CROSSFADE_MS));
    return () => window.clearTimeout(timer);
  }, [current, isVideo, paused, count, intervalMs, beginTransition]);

  useEffect(() => {
    setVideoDuration(0);
    if (!current || !isVideo || paused || count < 2) return;
    const timer = window.setTimeout(beginTransition, videoDuration > 0 ? videoDuration * 1000 + 1500 : 30000);
    return () => window.clearTimeout(timer);
  }, [current, isVideo, paused, count, videoDuration, beginTransition]);

  // Some mobile browsers miss `ended` when a clip finishes during the crossfade.
  // Once the incoming clip becomes active, immediately continue if it already ended.
  useEffect(() => {
    if (!isVideo || paused || count < 2 || incomingIndex !== null) return;
    const el = videoRef.current;
    if (!el || !el.ended) return;
    beginTransition();
  }, [current, isVideo, paused, count, incomingIndex, beginTransition]);

  useEffect(() => {
    const listeners: Array<[HTMLVideoElement, () => void]> = [];
    for (const el of [videoRef.current, incomingVideoRef.current]) {
      if (!el) continue;
      if (paused) {
        el.pause();
      } else {
        const tryPlay = () => {
          void el.play().catch(() => {});
        };
        tryPlay();
        el.addEventListener('canplay', tryPlay);
        listeners.push([el, tryPlay]);
      }
    }
    return () => {
      for (const [el, tryPlay] of listeners) el.removeEventListener('canplay', tryPlay);
    };
  }, [paused, current, incomingIndex]);

  useEffect(() => () => {
    if (transitionTimer.current !== null) window.clearTimeout(transitionTimer.current);
  }, []);

  if (!current) return null;

  const renderItem = (src: string, key: string, incoming: boolean) => {
    const video = isVideoUrl(src);
    const animationClass = incoming ? 'media-fade-in' : incomingIndex !== null ? 'media-fade-out' : 'media-fade-in';
    const classNames = `absolute inset-0 w-full h-full ${fitClass} ${objectPosition} ${className} ${animationClass}`;
    const itemStyle = { ...style, zIndex: incoming ? 2 : 1 };
    const scrim = scrimOpacity > 0 ? (
      <div aria-hidden="true" className="absolute inset-0 z-[3] pointer-events-none bg-[#05090D]" style={{ opacity: scrimOpacity }} />
    ) : null;
    if (video) {
      return (
        <>
          <video
            key={key}
            ref={incoming ? incomingVideoRef : videoRef}
            src={src}
            muted
            loop={count === 1}
            playsInline
            autoPlay={!paused}
            preload="auto"
            aria-label={alt}
            data-paused={paused ? 'true' : 'false'}
            onLoadedMetadata={incoming ? undefined : (event) => {
              const duration = event.currentTarget.duration;
              setVideoDuration(Number.isFinite(duration) ? duration : 0);
            }}
            onTimeUpdate={incoming ? undefined : (event) => {
              const el = event.currentTarget;
              if (count > 1 && Number.isFinite(el.duration) && el.duration - el.currentTime <= CROSSFADE_MS / 1000) {
                beginTransition();
              }
            }}
            onEnded={!incoming && count > 1 ? beginTransition : undefined}
            onError={!incoming && count > 1 ? beginTransition : undefined}
            style={itemStyle}
            className={classNames}
          />
          {scrim}
          {coverVideoMark && (
            <div
              aria-hidden="true"
              className="absolute left-0 top-0 z-[4] h-[clamp(22px,3vw,36px)] w-[clamp(100px,10vw,170px)] bg-[#05090D] pointer-events-none"
            />
          )}
        </>
      );
    }

    return (
      <>
        <img
          key={key}
          src={src}
          alt={alt}
          loading={loading}
          data-paused={paused ? 'true' : 'false'}
          onError={!incoming && count > 1 ? beginTransition : undefined}
          style={itemStyle}
          className={`${classNames} ${kenburns ? 'ambient-kenburns' : ''}`}
        />
        {scrim}
      </>
    );
  };

  return (
    <>
      {renderItem(current, current, false)}
      {incomingIndex !== null && renderItem(list[incomingIndex], list[incomingIndex], true)}
    </>
  );
}
