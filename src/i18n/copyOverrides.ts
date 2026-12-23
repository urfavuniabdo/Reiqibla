import type { Locale, LocalizedText } from '../types/store';
import { getUi, UI_COPY } from './translations';

export interface CopyEntry {
  path: string;
  text: LocalizedText;
}

function collectEntries(ar: unknown, en: unknown, path: string, entries: CopyEntry[]) {
  if (typeof ar === 'string' && typeof en === 'string') {
    entries.push({ path, text: { ar, en } });
    return;
  }
  if (!ar || !en || typeof ar !== 'object' || typeof en !== 'object') return;
  for (const key of Object.keys(ar)) {
    collectEntries(
      (ar as Record<string, unknown>)[key],
      (en as Record<string, unknown>)[key],
      path ? `${path}.${key}` : key,
      entries,
    );
  }
}

const entries: CopyEntry[] = [];
collectEntries(UI_COPY.ar, UI_COPY.en, '', entries);
export const COPY_ENTRIES: readonly CopyEntry[] = entries;

export function getUiWithOverrides(locale: Locale, overrides?: Record<string, LocalizedText>): ReturnType<typeof getUi> {
  if (!overrides || Object.keys(overrides).length === 0) return getUi(locale);
  const result = structuredClone(getUi(locale));
  for (const entry of COPY_ENTRIES) {
    const replacement = overrides[entry.path]?.[locale];
    if (typeof replacement !== 'string') continue;
    const parts = entry.path.split('.');
    let current: Record<string, unknown> = result as unknown as Record<string, unknown>;
    for (const part of parts.slice(0, -1)) current = current[part] as Record<string, unknown>;
    current[parts[parts.length - 1]] = replacement;
  }
  return result;
}
