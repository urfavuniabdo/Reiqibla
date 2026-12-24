import { useEffect, useRef, useState } from 'react';
import type { ColorReelConfig } from '../config/colorReels';

const FRAME_WIDTH = 676;
const FRAME_HEIGHT = 720;
const LOAD_CONCURRENCY = 16;

function frameSrc(index: number) {
  return `/reel/rings/f${String(index).padStart(3, '0')}.webp`;
}

interface ColorReelStageProps {
  reel: ColorReelConfig;
  colorId: string;
  colorHex: string;
  alt: string;
}

/**
 * Canvas player for a colour reel. Instead of scroll scrubbing, each colour click
 * plays the film from the current frame to that colour's resting frame (the last
 * frame of the colour's product) and holds there. Camel rests on the first frame.
 * Colours without film frames (the grey watch) show a still image instead.
 */
export function ColorReelStage({ reel, colorId, colorHex, alt }: ColorReelStageProps) {
  const stopFor = (id: string) => reel.stops[id] ?? reel.from;
  const stillFor = (id: string) => reel.stills?.[id];
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const framesRef = useRef<Array<HTMLImageElement | null>>([]);
  const pendingRef = useRef<Map<number, Promise<HTMLImageElement | null>>>(new Map());
  const stillsRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const pendingStillsRef = useRef<Map<string, Promise<HTMLImageElement | null>>>(new Map());
  const playheadRef = useRef<number>(stopFor(colorId));
  const shownRef = useRef<number>(stopFor(colorId));
  const stillShownRef = useRef<string | null>(stillFor(colorId) ? colorId : null);
  const startedRef = useRef(false);
  const runRef = useRef(0);
  const drawnRef = useRef<{ index: number; image: HTMLImageElement } | null>(null);
  const rafRef = useRef(0);
  const [hasImage, setHasImage] = useState(false);

  const loadFrame = (n: number): Promise<HTMLImageElement | null> => {
    const cached = framesRef.current[n];
    if (cached) return Promise.resolve(cached);
    const pending = pendingRef.current.get(n);
    if (pending) return pending;

    const promise = new Promise<HTMLImageElement | null>((resolve) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        framesRef.current[n] = img;
        if (stillShownRef.current === null && Math.round(shownRef.current) === n) paint(n);
        resolve(img);
      };
      img.onerror = () => resolve(null);
      img.src = frameSrc(n);
    });
    pendingRef.current.set(n, promise);
    return promise;
  };

  const loadStill = (id: string): Promise<HTMLImageElement | null> => {
    const url = stillFor(id);
    if (!url) return Promise.resolve(null);
    const cached = stillsRef.current.get(id);
    if (cached) return Promise.resolve(cached);
    const pending = pendingStillsRef.current.get(id);
    if (pending) return pending;

    const promise = new Promise<HTMLImageElement | null>((resolve) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        stillsRef.current.set(id, img);
        resolve(img);
      };
      img.onerror = () => resolve(null);
      img.src = url;
    });
    pendingStillsRef.current.set(id, promise);
    return promise;
  };

  const nearestLoaded = (want: number): { index: number; image: HTMLImageElement } | null => {
    const frames = framesRef.current;
    if (frames[want]) return { index: want, image: frames[want] as HTMLImageElement };
    for (let d = 1; d <= reel.to - reel.from; d += 1) {
      const before = want - d;
      const after = want + d;
      if (before >= reel.from && frames[before]) {
        return { index: before, image: frames[before] as HTMLImageElement };
      }
      if (after <= reel.to && frames[after]) {
        return { index: after, image: frames[after] as HTMLImageElement };
      }
    }
    return null;
  };

  function paint(want: number) {
    const canvas = canvasRef.current;
    const frame = Math.max(reel.from, Math.min(reel.to, Math.round(want)));
    const exact = framesRef.current[frame];
    const picked = exact ? { index: frame, image: exact } : nearestLoaded(frame);
    if (!canvas || !picked) return;
    if (drawnRef.current && drawnRef.current.index === picked.index && drawnRef.current.image === picked.image) {
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(picked.image, 0, 0, canvas.width, canvas.height);
    drawnRef.current = picked;
    stillShownRef.current = null;
    setHasImage(true);
  }

  function paintStill(img: HTMLImageElement, id: string) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const width = img.naturalWidth || canvas.width;
    const height = img.naturalHeight || canvas.height;
    const scale = Math.min(canvas.width / width, canvas.height / height);
    const drawWidth = width * scale;
    const drawHeight = height * scale;
    ctx.drawImage(img, (canvas.width - drawWidth) / 2, (canvas.height - drawHeight) / 2, drawWidth, drawHeight);
    drawnRef.current = null;
    stillShownRef.current = id;
    setHasImage(true);
  }

  // Preload this page's part of the film, nearest to the opening frame first.
  useEffect(() => {
    framesRef.current = new Array(reel.count + 1).fill(null);
    pendingRef.current = new Map();
    stillsRef.current = new Map();
    pendingStillsRef.current = new Map();
    drawnRef.current = null;
    stillShownRef.current = stillFor(colorId) ? colorId : null;
    setHasImage(false);
    let cancelled = false;

    // Start from the first film stop when the page opens on a still colour.
    const first = stillFor(colorId) ? (Object.values(reel.stops)[0] ?? reel.from) : stopFor(colorId);
    const queue: number[] = [first];
    for (let d = 1; d <= reel.to - reel.from; d += 1) {
      if (first - d >= reel.from) queue.push(first - d);
      if (first + d <= reel.to) queue.push(first + d);
    }

    const workers = Array.from({ length: LOAD_CONCURRENCY }, async () => {
      while (!cancelled && queue.length > 0) {
        const next = queue.shift();
        if (next !== undefined) await loadFrame(next);
      }
    });
    void Promise.all(workers);
    // Warm the still images too, so the colour answers at once.
    Object.keys(reel.stills ?? {}).forEach((id) => void loadStill(id));

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reel]);

  // Show the clicked colour: a still for colours outside the film, otherwise play
  // the film from the shown frame to the clicked colour's resting frame.
  useEffect(() => {
    const run = ++runRef.current;
    cancelAnimationFrame(rafRef.current);

    const still = stillFor(colorId);
    if (still) {
      void loadStill(colorId).then((img) => {
        if (!img || run !== runRef.current) return;
        paintStill(img, colorId);
      });
      return;
    }

    const target = stopFor(colorId);

    if (!startedRef.current) {
      startedRef.current = true;
      stillShownRef.current = null;
      playheadRef.current = target;
      shownRef.current = target;
      void loadFrame(target).then((img) => {
        if (img && run === runRef.current) paint(target);
      });
      return;
    }

    // Coming from a still image (or another colour with no film frames):
    // cut straight to the resting frame of the clicked colour.
    if (stillShownRef.current !== null) {
      stillShownRef.current = null;
      playheadRef.current = target;
      shownRef.current = target;
      void loadFrame(target).then((img) => {
        if (img && run === runRef.current) paint(target);
      });
      return;
    }

    const from = Math.round(shownRef.current);
    if (from === target) return;

    const reduce =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduce) {
      shownRef.current = target;
      playheadRef.current = target;
      void loadFrame(target).then((img) => {
        if (img && run === runRef.current) paint(target);
      });
      return;
    }

    // Make sure every frame on the way is loaded, so no wrong frame is ever painted mid-play.
    const path: number[] = [];
    const step = target > from ? 1 : -1;
    for (let n = from; n !== target + step; n += step) path.push(n);

    let fallback = 0;
    const land = () => {
      if (run !== runRef.current) return;
      playheadRef.current = target;
      shownRef.current = target;
      paint(target);
    };

    void Promise.all(path.map((n) => loadFrame(n))).then(() => {
      if (run !== runRef.current) return;
      // A hidden tab pauses animation frames: land on the target frame at once.
      if (document.visibilityState === 'hidden') {
        land();
        return;
      }
      const distance = Math.abs(target - from);
      const duration = Math.min(2600, Math.max(800, distance * 16));
      const start = performance.now();

      const tick = (now: number) => {
        if (run !== runRef.current) return;
        const t = Math.min(1, (now - start) / duration);
        const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        const value = from + (target - from) * eased;
        playheadRef.current = value;
        shownRef.current = Math.round(value);
        paint(value);
        if (t < 1) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          land();
        }
      };
      rafRef.current = requestAnimationFrame(tick);
      // If animation frames stall for any reason, still land on the final frame.
      fallback = window.setTimeout(land, duration + 350);
    });

    return () => {
      window.clearTimeout(fallback);
      cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [colorId, reel]);

  useEffect(
    () => () => {
      runRef.current += 1;
      cancelAnimationFrame(rafRef.current);
    },
    []
  );

  return (
    <div className="absolute inset-4 flex items-center justify-center">
      <div
        aria-hidden="true"
        className={`absolute w-48 h-48 md:w-56 md:h-56 rounded-full transition-opacity duration-500 ring-1 ring-black/10 ${
          hasImage ? 'opacity-0' : 'opacity-100'
        }`}
        style={{
          backgroundColor: colorHex,
          boxShadow:
            'inset -18px -22px 40px rgba(5,9,13,0.28), inset 12px 14px 28px rgba(255,255,255,0.24), 0 28px 60px rgba(12,20,28,0.22)',
        }}
      />
      <canvas
        ref={canvasRef}
        width={FRAME_WIDTH}
        height={FRAME_HEIGHT}
        role="img"
        aria-label={alt}
        className={`relative h-full w-auto max-w-full object-contain transition-opacity duration-500 ${
          hasImage ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
