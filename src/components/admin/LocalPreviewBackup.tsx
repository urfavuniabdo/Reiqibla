import { useEffect, useState } from 'react';
import { readStoredCmsStateAsync } from '../../services/cmsApi';
import type { CmsState } from '../../types/cms';

// Previous preview builds stored edits on this browser. Keep a way to export
// them even when the shared API is unavailable.
export function LocalPreviewBackup({ isRtl }: { isRtl: boolean }) {
  const [preview, setPreview] = useState<CmsState | null>(null);

  useEffect(() => {
    let active = true;
    void readStoredCmsStateAsync().then((state) => {
      if (active) setPreview(state);
    }).catch(() => {});
    return () => { active = false; };
  }, []);

  if (!preview) return null;

  const download = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(preview, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `iqibla-local-preview-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <button type="button" onClick={download} className="rounded-full border border-current px-4 py-2 text-xs font-semibold">
      {isRtl ? 'تصدير تعديلات المعاينة من هذا المتصفح' : 'Export this browser’s preview edits'}
    </button>
  );
}
