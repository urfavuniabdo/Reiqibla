import type { CmsMediaItem, CmsState } from '../types/cms';

type UploadImage = (file: File, title: string, category: CmsMediaItem['category']) => Promise<CmsMediaItem>;

const IMAGE_EXTENSIONS: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

function visitStrings(value: unknown, visit: (text: string) => string): unknown {
  if (typeof value === 'string') return visit(value);
  if (Array.isArray(value)) return value.map((item) => visitStrings(item, visit));
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, visitStrings(item, visit)]));
  }
  return value;
}

function inlineImageFile(dataUrl: string, index: number): File {
  const match = /^data:(image\/(?:png|jpeg|webp|gif));base64,([a-z0-9+/=\s]+)$/i.exec(dataUrl);
  if (!match) throw new Error('النسخة تحتوي على وسائط مضمّنة غير مدعومة. استبدلها بروابط قبل الاستيراد. / Unsupported inline media in backup.');
  const mime = match[1].toLowerCase();
  let binary: string;
  try {
    binary = atob(match[2].replace(/\s/g, ''));
  } catch {
    throw new Error('إحدى الصور في النسخة غير صالحة. / An image in the backup is invalid.');
  }
  if (binary.length > 5 * 1024 * 1024) {
    throw new Error('إحدى الصور أكبر من 5 ميجابايت. / An image exceeds the 5 MB upload limit.');
  }
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new File([bytes], `imported-image-${index + 1}.${IMAGE_EXTENSIONS[mime]}`, { type: mime });
}

// Preview backups can contain data URLs. Upload each unique image once before
// saving the imported content so SQL stores shared media URLs.
export async function prepareCmsForRemoteImport(state: CmsState, upload: UploadImage): Promise<CmsState> {
  const inline = new Set<string>();
  visitStrings(state, (value) => {
    if (value.startsWith('data:')) inline.add(value);
    return value;
  });
  if (!inline.size) return state;

  // Validate the entire backup before starting uploads.
  const files = [...inline].map((url, index) => ({ url, file: inlineImageFile(url, index) }));
  const uploaded = new Map<string, CmsMediaItem>();
  for (const { url, file } of files) {
    const media = state.media.find((item) => item.url === url);
    uploaded.set(url, await upload(file, media?.title || file.name, media?.category || 'uploaded'));
  }

  const result = visitStrings(state, (value) => uploaded.get(value)?.url ?? value) as CmsState;
  const seen = new Set<string>();
  result.media = result.media.flatMap((item, index) => {
    const replacement = uploaded.get(state.media[index].url);
    const next = replacement ? { ...item, id: replacement.id, createdAtIso: replacement.createdAtIso } : item;
    if (seen.has(next.id)) return [];
    seen.add(next.id);
    return [next];
  });
  return result;
}
