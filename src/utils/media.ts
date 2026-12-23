const VIDEO_EXTENSION_RE = /\.(mp4|webm|ogg|ogv|mov|m4v)$/i;

export function isVideoUrl(url: string): boolean {
  const value = url.trim().toLowerCase();
  if (!value) return false;
  if (value.startsWith('data:video/')) return true;
  if (value.startsWith('data:image/')) return false;
  const path = value.split(/[?#]/)[0];
  return VIDEO_EXTENSION_RE.test(path);
}

export function isVideoFile(file: File): boolean {
  if (file.type.startsWith('video/')) return true;
  if (file.type.startsWith('image/')) return false;
  return VIDEO_EXTENSION_RE.test(file.name);
}

export type SupportedVideoMime = 'video/mp4' | 'video/webm' | 'video/ogg';

// Returns the browser-safe video type, or null when the format may not play in Chrome/Safari
// (for example .mov / QuickTime / HEVC). Falls back to the file extension when the type is empty.
export function resolveSupportedVideoMime(file: File): SupportedVideoMime | null {
  if (file.type === 'video/mp4' || file.type === 'video/webm' || file.type === 'video/ogg') {
    return file.type;
  }
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (ext === 'mp4') return 'video/mp4';
  if (ext === 'webm') return 'video/webm';
  if (ext === 'ogg' || ext === 'ogv') return 'video/ogg';
  return null;
}

// Combines the new media list with the old single-media field (keeps older saved states working).
export function mediaListFrom(single?: string, list?: string[]): string[] {
  const clean = (list ?? []).map((item) => item.trim()).filter(Boolean);
  if (clean.length > 0) return clean;
  const value = single?.trim();
  return value ? [value] : [];
}

// Best still image for small cards and previews that cannot show a video.
export function firstImageUrl(list: string[], fallback = ''): string {
  return list.find((item) => !isVideoUrl(item)) ?? fallback;
}
