import type { CmsAuthMode, CmsSession, CmsState } from '../types/cms';

export const CMS_STORAGE_KEY = 'iqibla_cms_state_v1';
export const CMS_SESSION_STORAGE_KEY = 'iqibla_admin_session_v1';

const RAW_API_BASE = (import.meta.env?.VITE_API_BASE_URL as string | undefined)?.trim() ?? '';

export function getApiBaseUrl(): string {
  return RAW_API_BASE.replace(/\/+$/, '');
}

export function resolveCmsMode(options: {
  production?: boolean;
  mode?: string;
  override?: string;
  apiBase?: string;
}): CmsAuthMode {
  if (options.production || options.apiBase) return 'api';
  if (options.mode === 'local-preview' || options.override === 'local-preview') return 'local-preview';
  return 'api';
}

export function isRemoteApiConfigured(): boolean {
  return resolveCmsMode({
    production: import.meta.env?.PROD,
    mode: import.meta.env?.MODE,
    override: import.meta.env?.VITE_CMS_MODE,
    apiBase: RAW_API_BASE,
  }) === 'api';
}

export function isSafeMediaUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) return true;
  if (trimmed.startsWith('data:image/')) {
    return /^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml);base64,[A-Za-z0-9+/=]+$/i.test(trimmed);
  }
  if (trimmed.startsWith('data:video/')) {
    return /^data:video\/(mp4|webm|ogg|quicktime|x-m4v);base64,[A-Za-z0-9+/=]+$/i.test(trimmed);
  }
  return false;
}

export function isValidHexColor(value: string): boolean {
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(value.trim());
}

export function slugify(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06FF\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || `item-${Date.now()}`;
}

export function readStoredCmsState(): CmsState | null {
  try {
    const raw = window.localStorage.getItem(CMS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CmsState;
    if (!parsed || typeof parsed !== 'object' || !parsed.theme || !Array.isArray(parsed.products)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

const CMS_IDB_NAME = 'iqibla_cms_store';
const CMS_IDB_STORE = 'state';
const CMS_IDB_KEY = 'cms_state';

function openCmsDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not available.'));
      return;
    }
    const request = indexedDB.open(CMS_IDB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(CMS_IDB_STORE)) {
        db.createObjectStore(CMS_IDB_STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Unable to open IndexedDB.'));
  });
}

async function writeIdbCmsState(state: CmsState): Promise<void> {
  const db = await openCmsDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(CMS_IDB_STORE, 'readwrite');
      tx.objectStore(CMS_IDB_STORE).put(state, CMS_IDB_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Unable to save to IndexedDB.'));
      tx.onabort = () => reject(tx.error ?? new Error('Unable to save to IndexedDB.'));
    });
  } finally {
    db.close();
  }
}

async function readIdbCmsState(): Promise<CmsState | null> {
  try {
    const db = await openCmsDb();
    try {
      return await new Promise<CmsState | null>((resolve, reject) => {
        const tx = db.transaction(CMS_IDB_STORE, 'readonly');
        const request = tx.objectStore(CMS_IDB_STORE).get(CMS_IDB_KEY);
        request.onsuccess = () => {
          const value = request.result as CmsState | undefined;
          if (!value || typeof value !== 'object' || !value.theme || !Array.isArray(value.products)) {
            resolve(null);
            return;
          }
          resolve(value);
        };
        request.onerror = () => reject(request.error ?? new Error('Unable to read IndexedDB.'));
      });
    } finally {
      db.close();
    }
  } catch {
    return null;
  }
}

async function clearIdbCmsState(): Promise<void> {
  try {
    const db = await openCmsDb();
    try {
      await new Promise<void>((resolve) => {
        const tx = db.transaction(CMS_IDB_STORE, 'readwrite');
        tx.objectStore(CMS_IDB_STORE).delete(CMS_IDB_KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
        tx.onabort = () => resolve();
      });
    } finally {
      db.close();
    }
  } catch {
    // Ignore cleanup errors
  }
}

// Keeps the full CMS state even when localStorage is full (large uploaded images):
// falls back to IndexedDB, which has a much larger quota.
export async function writeStoredCmsState(state: CmsState): Promise<void> {
  const serialized = JSON.stringify(state);
  try {
    window.localStorage.setItem(CMS_STORAGE_KEY, serialized);
    void clearIdbCmsState();
    return;
  } catch {
    // localStorage quota reached; try IndexedDB below.
  }
  try {
    await writeIdbCmsState(state);
    window.localStorage.removeItem(CMS_STORAGE_KEY);
  } catch {
    throw new Error(
      'مساحة التخزين ممتلئة. احذف بعض الصور المرفوعة ثم حاول مرة أخرى. / Storage is full. Delete some uploaded images and try again.'
    );
  }
}

// Reads the state from localStorage first, then from the IndexedDB fallback.
export async function readStoredCmsStateAsync(): Promise<CmsState | null> {
  const fromLocal = readStoredCmsState();
  if (fromLocal) return fromLocal;
  return readIdbCmsState();
}

export function readStoredSession(): CmsSession | null {
  try {
    const raw = window.sessionStorage.getItem(CMS_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CmsSession;
    if (!parsed?.token || !parsed.expiresAtIso) return null;
    if (Date.parse(parsed.expiresAtIso) <= Date.now()) {
      window.sessionStorage.removeItem(CMS_SESSION_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function writeStoredSession(session: CmsSession | null): void {
  try {
    if (!session) {
      window.sessionStorage.removeItem(CMS_SESSION_STORAGE_KEY);
      return;
    }
    window.sessionStorage.setItem(CMS_SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage issues
  }
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  token?: string
): Promise<T> {
  const base = getApiBaseUrl();
  const headers = new Headers(options.headers);
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  const response = await fetch(`${base}${path}`, {
    ...options,
    headers,
  });
  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const payload = (await response.json()) as { message?: string; error?: string };
      message = payload.message ?? payload.error ?? message;
    } catch {
      // keep default status message
    }
    throw new Error(message);
  }
  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

export async function fetchCmsFromApi(): Promise<CmsState> {
  return apiRequest<CmsState>('/api/cms', { method: 'GET' });
}

export async function loginAdminApi(email: string, password: string): Promise<CmsSession> {
  return apiRequest<CmsSession>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

function changesFor<T extends { id: string }>(before: T[], after: T[]) {
  const previous = new Map(before.map((item) => [item.id, item]));
  const current = new Set(after.map((item) => item.id));
  return {
    upsert: after.filter((item) => JSON.stringify(previous.get(item.id)) !== JSON.stringify(item)),
    deleted: before.filter((item) => !current.has(item.id)).map((item) => item.id),
  };
}

export async function saveCmsStateApi(before: CmsState, after: CmsState, token: string): Promise<CmsState> {
  const products = changesFor(before.products, after.products);
  const sections = changesFor(before.sections, after.sections);
  const categories = changesFor(before.categories, after.categories);
  const media = changesFor(before.media, after.media);
  const changes = {
    products: products.upsert, deleteProducts: products.deleted,
    sections: sections.upsert, deleteSections: sections.deleted,
    categories: categories.upsert, deleteCategories: categories.deleted,
    media: media.upsert, deleteMedia: media.deleted,
    ...(JSON.stringify(before.theme) !== JSON.stringify(after.theme) ? { theme: after.theme } : {}),
    ...(JSON.stringify(before.siteTexts) !== JSON.stringify(after.siteTexts) ? { siteTexts: after.siteTexts } : {}),
  };
  const changed = Object.values(changes).some((value) => !Array.isArray(value) || value.length > 0);
  if (!changed) return after;
  const productOnly = products.upsert.length + products.deleted.length === 1
    && !sections.upsert.length && !sections.deleted.length
    && !categories.upsert.length && !categories.deleted.length
    && !media.upsert.length && !media.deleted.length
    && !('theme' in changes) && !('siteTexts' in changes);
  let path = '/api/admin/content';
  let method = 'PUT';
  let body: unknown = changes;
  if (productOnly) {
    if (products.deleted.length) {
      path = `/api/admin/families/by-key/${encodeURIComponent(products.deleted[0])}`;
      method = 'DELETE';
      body = undefined;
    } else {
      const product = products.upsert[0];
      const exists = before.products.some((item) => item.id === product.id);
      path = exists ? `/api/admin/families/by-key/${encodeURIComponent(product.id)}` : '/api/admin/families';
      method = exists ? 'PUT' : 'POST';
      body = product;
    }
  } else if (sections.upsert.length + sections.deleted.length > 0
    && !products.upsert.length && !products.deleted.length
    && !categories.upsert.length && !categories.deleted.length
    && !media.upsert.length && !media.deleted.length
    && !('theme' in changes) && !('siteTexts' in changes)) {
    const oldPages = sections.deleted.map((id) => before.sections.find((s) => s.id === id)?.pageKey);
    const pages = new Set([...sections.upsert.map((s) => s.pageKey), ...oldPages].filter(Boolean));
    if (pages.size === 1) {
      path = `/api/admin/pages/${encodeURIComponent([...pages][0]!)}`;
      body = { sections: sections.upsert, deleteSections: sections.deleted };
    }
  } else if (!products.upsert.length && !products.deleted.length
    && !sections.upsert.length && !sections.deleted.length
    && !categories.upsert.length && !categories.deleted.length
    && !media.upsert.length && !media.deleted.length
    && ('theme' in changes || 'siteTexts' in changes)) {
    path = '/api/admin/site-config';
  }
  await apiRequest(path, { method, ...(body === undefined ? {} : { body: JSON.stringify(body) }) }, token);
  return fetchCmsFromApi();
}

export async function uploadMediaApi(
  file: File,
  title: string,
  category: string,
  token: string
): Promise<{ id: string; title: string; url: string; category: string; createdAtIso: string }> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('title', title);
  formData.append('category', category);
  return apiRequest('/api/admin/media/upload', { method: 'POST', body: formData }, token);
}
