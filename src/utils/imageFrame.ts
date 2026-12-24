import type { CSSProperties } from 'react';

export interface ImageFrameControls {
  focusX?: number;
  focusY?: number;
  zoom?: number;
}

export function clampNumber(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Reads legacy Tailwind object-position classes such as `object-[50%_72%]`. */
export function parseObjectPosition(value?: string): { x?: number; y?: number } {
  if (!value) return {};
  const match = value.match(/object-\[(\d+)%_(\d+)%\]/);
  if (match) return { x: Number(match[1]), y: Number(match[2]) };
  if (value.includes('object-top')) return { y: 0 };
  if (value.includes('object-bottom')) return { y: 100 };
  if (value.includes('object-left')) return { x: 0 };
  if (value.includes('object-right')) return { x: 100 };
  if (value.includes('object-center')) return { x: 50, y: 50 };
  return {};
}

/**
 * Builds the inline CSS that moves and zooms an image inside its frame.
 * Returns an empty object when nothing is set, so the existing styles stay in place.
 */
export function frameStyle(
  frame: ImageFrameControls,
  defaults?: { x?: number; y?: number }
): CSSProperties {
  const style: CSSProperties = {};
  const hasX = typeof frame.focusX === 'number' && Number.isFinite(frame.focusX);
  const hasY = typeof frame.focusY === 'number' && Number.isFinite(frame.focusY);
  if (hasX || hasY || defaults) {
    const x = clampNumber(hasX ? frame.focusX! : defaults?.x ?? 50, 0, 100);
    const y = clampNumber(hasY ? frame.focusY! : defaults?.y ?? 50, 0, 100);
    style.objectPosition = `${x}% ${y}%`;
  }
  if (typeof frame.zoom === 'number' && Number.isFinite(frame.zoom)) {
    const zoom = clampNumber(frame.zoom, 1, 4);
    if (zoom !== 1) style.transform = `scale(${zoom})`;
  }
  return style;
}

/** Converts a category (legacy object-position class + new image controls) to framing values. */
export function categoryFrame(category: {
  heroObjectPosition?: string;
  heroFocusX?: number;
  heroFocusY?: number;
  heroZoom?: number;
}): ImageFrameControls {
  const legacy = parseObjectPosition(category.heroObjectPosition);
  return {
    focusX: category.heroFocusX ?? legacy.x ?? 50,
    focusY: category.heroFocusY ?? legacy.y ?? 50,
    zoom: category.heroZoom ?? 1,
  };
}
