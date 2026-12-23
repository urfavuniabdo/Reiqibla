import type { SpecCategoryGroup, SpecGroupIcon } from '../../types/store';

const icons: SpecGroupIcon[] = ['layers', 'monitor', 'compass', 'battery', 'shield', 'smartphone', 'package', 'sparkles'];
const blank = () => ({ ar: '', en: '' });

export function SpecGroupsEditor({ groups, onChange, isRtl }: {
  groups: SpecCategoryGroup[];
  onChange: (groups: SpecCategoryGroup[]) => void;
  isRtl: boolean;
}) {
  const input = 'w-full rounded-lg border border-[#0C141C]/15 bg-white p-3 text-sm';
  const update = (index: number, patch: Partial<SpecCategoryGroup>) =>
    onChange(groups.map((group, i) => i === index ? { ...group, ...patch } : group));
  return (
    <section className="space-y-4 border-t border-[#0C141C]/10 pt-6">
      <div className="flex justify-between">
        <h3 className="text-xs font-semibold text-[#A9761C]">{isRtl ? 'مجموعات المواصفات' : 'Specification groups'}</h3>
        <button type="button" className="text-sm underline" onClick={() => onChange([...groups, {
          id: `spec-${Date.now()}`, icon: 'layers', title: blank(), items: [],
        }])}>{isRtl ? 'إضافة مجموعة' : 'Add group'}</button>
      </div>
      {groups.map((group, index) => (
        <div key={group.id} className="space-y-3 rounded-xl border border-[#0C141C]/10 bg-white p-4">
          <div className="flex justify-between gap-3">
            <select value={group.icon} className={input} onChange={(e) => update(index, { icon: e.target.value as SpecGroupIcon })}>
              {icons.map((icon) => <option key={icon}>{icon}</option>)}
            </select>
            <button type="button" className="text-xs text-red-700" onClick={() => onChange(groups.filter((_, i) => i !== index))}>{isRtl ? 'حذف المجموعة' : 'Remove group'}</button>
          </div>
          {(['ar', 'en'] as const).map((locale) => <input key={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'} className={input}
            placeholder={`Title ${locale.toUpperCase()}`} value={group.title[locale]}
            onChange={(e) => update(index, { title: { ...group.title, [locale]: e.target.value } })} />)}
          {group.items.map((item, itemIndex) => (
            <div key={itemIndex} className="space-y-2 rounded-lg bg-[#F2F2F2] p-3">
              {(['label', 'value'] as const).map((field) => (['ar', 'en'] as const).map((locale) => (
                <input key={field + locale} dir={locale === 'ar' ? 'rtl' : 'ltr'} className={input} placeholder={`${field} ${locale}`}
                  value={item[field][locale]} onChange={(e) => update(index, { items: group.items.map((current, i) =>
                    i === itemIndex ? { ...current, [field]: { ...current[field], [locale]: e.target.value } } : current) })} />
              )))}
              <button type="button" className="text-xs text-red-700" onClick={() => update(index, { items: group.items.filter((_, i) => i !== itemIndex) })}>{isRtl ? 'حذف المواصفة' : 'Remove spec'}</button>
            </div>
          ))}
          <button type="button" className="text-xs underline" onClick={() => update(index, { items: [...group.items, { label: blank(), value: blank() }] })}>
            {isRtl ? 'إضافة مواصفة' : 'Add spec'}
          </button>
        </div>
      ))}
    </section>
  );
}
