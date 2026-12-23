import { useMemo, useState } from 'react';
import { COPY_ENTRIES } from '../../i18n/copyOverrides';
import type { LocalizedText } from '../../types/store';

interface CopyEditorProps {
  isRtl: boolean;
  overrides?: Record<string, LocalizedText>;
  saving: boolean;
  onSave: (overrides: Record<string, LocalizedText>) => Promise<void>;
}

export function CopyEditor({ isRtl, overrides, saving, onSave }: CopyEditorProps) {
  const [draft, setDraft] = useState<Record<string, LocalizedText>>(overrides ?? {});
  const [group, setGroup] = useState('');
  const [search, setSearch] = useState('');
  const [limit, setLimit] = useState(25);
  const [error, setError] = useState('');
  const groups = useMemo(() => [...new Set(COPY_ENTRIES.map((entry) => entry.path.split('.')[0]))], []);
  const filtered = COPY_ENTRIES.filter((entry) => {
    const text = draft[entry.path] ?? entry.text;
    return (!group || entry.path.startsWith(`${group}.`))
      && `${entry.path} ${text.ar} ${text.en}`.toLowerCase().includes(search.toLowerCase());
  });
  const input = 'w-full rounded-lg border border-[#0C141C]/15 bg-white p-3 text-sm';

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-white p-5 space-y-3">
        <h2 className="text-xl font-semibold">{isRtl ? 'نصوص واجهة الموقع' : 'Storefront copy'}</h2>
        <p className="text-sm text-[#6E6A66]">{isRtl ? 'عدّل النصوص بالعربي والإنجليزي ثم انشر التغييرات.' : 'Edit Arabic and English text and publish your changes.'}</p>
        <div className="grid gap-3 md:grid-cols-2">
          <select value={group} onChange={(e) => { setGroup(e.target.value); setLimit(25); }} className={input}>
            <option value="">{isRtl ? 'كل المجموعات' : 'All groups'}</option>
            {groups.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
          <input value={search} onChange={(e) => { setSearch(e.target.value); setLimit(25); }} placeholder={isRtl ? 'ابحث في النصوص' : 'Search text'} className={input} />
        </div>
      </div>
      {filtered.slice(0, limit).map(({ path, text }) => {
        const value = draft[path] ?? text;
        return (
          <div key={path} className="rounded-2xl bg-white p-5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <code dir="ltr" className="text-xs text-[#6E6A66]">{path}</code>
              {draft[path] && <button type="button" className="text-xs underline" onClick={() => setDraft((previous) => {
                const next = { ...previous }; delete next[path]; return next;
              })}>{isRtl ? 'استعادة الأصل' : 'Restore default'}</button>}
            </div>
            <textarea aria-label={`${path} Arabic`} dir="rtl" value={value.ar} className={input} onChange={(e) => setDraft((p) => ({ ...p, [path]: { ...value, ar: e.target.value } }))} />
            <textarea aria-label={`${path} English`} dir="ltr" value={value.en} className={input} onChange={(e) => setDraft((p) => ({ ...p, [path]: { ...value, en: e.target.value } }))} />
          </div>
        );
      })}
      {filtered.length > limit && <button type="button" onClick={() => setLimit((n) => n + 25)} className="text-sm underline">{isRtl ? 'عرض المزيد' : 'Show more'}</button>}
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button type="button" disabled={saving} className="rounded-full bg-[#0C141C] px-6 py-3 text-sm font-semibold text-white disabled:opacity-50" onClick={async () => {
        setError('');
        try { await onSave(draft); } catch (e) { setError(e instanceof Error ? e.message : 'Unable to save.'); }
      }}>{saving ? (isRtl ? 'جاري الحفظ' : 'Saving') : (isRtl ? 'نشر النصوص' : 'Publish copy')}</button>
    </div>
  );
}
