import type { CmsSession, CmsState } from '../types/cms';

export const CMS_STORAGE_KEY = 'iqibla_cms_state_v1';
export const CMS_SESSION_STORAGE_KEY = 'iqibla_admin_session_v1';

const RAW_API_BASE = (import.meta.env?.VITE_API_BASE_URL as string | undefined)?.trim() ?? '';

export function getApiBaseUrl(): string {
  return RAW_API_BASE.replace(/\/+$/, '');
}

export function isRemoteApiConfigured(): boolean {
  return getApiBaseUrl().length > 0;
}

export function isSafeMediaUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) return true;
  if (trimmed.startsWith('data:image/')) {
    return /^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml);base64,[A-Za-z0-9+/=]+$/i.test(trimmed);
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

export function writeStoredCmsState(state: CmsState): void {
  window.localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(state));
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

export async function saveCmsStateApi(state: CmsState, token: string): Promise<CmsState> {
  return apiRequest<CmsState>(
    '/api/admin/cms',
    {
      method: 'PUT',
      body: JSON.stringify(state),
    },
    token
  );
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
