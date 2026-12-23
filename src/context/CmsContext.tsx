import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type {
  CmsAuthMode,
  CmsCategory,
  CmsMediaItem,
  CmsProduct,
  CmsSection,
  CmsSectionPageKey,
  CmsSession,
  CmsSiteTexts,
  CmsState,
  CmsTheme,
} from '../types/cms';
import { createDefaultCmsState, DEFAULT_CMS_SECTIONS, DEFAULT_CMS_THEME } from '../data/cmsDefaults';
import { isVideoFile, resolveSupportedVideoMime } from '../utils/media';
import { prepareCmsForRemoteImport } from '../services/cmsImport';
import {
  fetchCmsFromApi,
  isRemoteApiConfigured,
  loginAdminApi,
  readStoredCmsState,
  readStoredCmsStateAsync,
  readStoredSession,
  saveCmsStateApi,
  uploadMediaApi,
  writeStoredCmsState,
  writeStoredSession,
} from '../services/cmsApi';

interface CmsContextValue {
  cms: CmsState;
  authMode: CmsAuthMode;
  session: CmsSession | null;
  loading: boolean;
  ready: boolean;
  saving: boolean;
  lastError: string | null;
  clearError: () => void;

  // Storefront queries (visible + sorted)
  visibleCategories: CmsCategory[];
  visibleProducts: CmsProduct[];
  getCategoryBySlug: (slug: string) => CmsCategory | undefined;
  getProductBySlug: (slug: string) => CmsProduct | undefined;
  getProductById: (id: string) => CmsProduct | undefined;
  getProductsForCategory: (category: CmsCategory) => CmsProduct[];
  getSectionsForPage: (pageKey: CmsSectionPageKey, includeHidden?: boolean) => CmsSection[];

  // Admin auth
  loginAdmin: (email: string, password: string) => Promise<void>;
  enterLocalPreviewAdmin: () => void;
  logoutAdmin: () => void;

  // Mutations (persist to .NET API when configured, or localStorage in preview)
  saveAll: (nextState: CmsState) => Promise<CmsState>;
  updateTheme: (theme: CmsTheme) => Promise<void>;
  updateSiteTexts: (siteTexts: CmsSiteTexts) => Promise<void>;
  upsertCategory: (category: CmsCategory) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  reorderCategories: (orderedIds: string[]) => Promise<void>;
  upsertProduct: (product: CmsProduct) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  reorderProducts: (orderedIds: string[]) => Promise<void>;
  upsertSection: (section: CmsSection) => Promise<void>;
  deleteSection: (id: string) => Promise<void>;
  reorderSections: (pageKey: CmsSectionPageKey, orderedIds: string[]) => Promise<void>;
  addMediaItem: (item: CmsMediaItem) => Promise<void>;
  uploadMediaFile: (
    file: File,
    title: string,
    category: CmsMediaItem['category']
  ) => Promise<CmsMediaItem>;
  deleteMediaItem: (id: string) => Promise<void>;
  resetToDefaults: () => Promise<void>;
  importJsonState: (jsonString: string) => Promise<void>;
  exportJsonState: () => string;
}

const CmsContext = createContext<CmsContextValue | null>(null);

function applyThemeCssVariables(theme: CmsTheme) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.style.setProperty('--color-obsidian', theme.obsidian);
  root.style.setProperty('--color-obsidian-deep', theme.obsidianDeep);
  root.style.setProperty('--color-obsidian-soft', theme.obsidianSoft);
  root.style.setProperty('--color-gold', theme.gold);
  root.style.setProperty('--color-gold-hover', theme.goldHover);
  root.style.setProperty('--color-gold-ink', theme.goldInk);
  root.style.setProperty('--color-gold-light', theme.goldLight);
  root.style.setProperty('--color-alabaster', theme.alabaster);
  root.style.setProperty('--color-canvas', theme.canvas);
  root.style.setProperty('--color-sand', theme.sand);
  root.style.setProperty('--color-sand-deep', theme.sandDeep);
  root.style.setProperty('--color-ink', theme.obsidian);
  root.style.setProperty('--color-ink-muted', theme.inkMuted);
  root.style.setProperty('--color-ink-subtle', theme.inkSubtle);
}

// Colours stored by earlier previews, mapped to the current palette: gold from the old site, neutral blacks.
const LEGACY_HEX_MAP: Record<string, string> = {
  '#091227': '#0C141C',
  '#060D1C': '#05090D',
  '#12203B': '#141F2B',
  '#C89E46': '#E0AC3E',
  '#B88F38': '#C7962F',
  '#8C6A24': '#A9761C',
  '#DFBD74': '#E3B657',
  '#FAF9F6': '#FFFFFF',
  '#F2EDE3': '#F2F2F2',
  '#E6DFD0': '#E6E2DA',
  '#565F67': '#6E6A66',
  '#6E767E': '#6E6A66',
  '#A7906D': '#998A77',
  '#1A1F24': '#191919',
  '#3A462B': '#272D1C',
  '#4E2A2B': '#431D1D',
  '#2F3236': '#484848',
  '#A7A49B': '#97948C',
  '#CBB9AE': '#D6C7BB',
};

function upgradeHex(value: string): string {
  return LEGACY_HEX_MAP[value.toUpperCase()] ?? value;
}

function migrateLegacyPalette(state: CmsState): CmsState {
  const legacyTheme =
    state.theme.gold.toUpperCase() === '#C89E46' || state.theme.obsidian.toUpperCase() === '#091227';

  const base: CmsState = legacyTheme
    ? {
        ...state,
        theme: { ...DEFAULT_CMS_THEME },
        products: state.products.map((product) => ({
          ...product,
          variants: product.variants.map((variant) => ({
            ...variant,
            colorHex: upgradeHex(variant.colorHex),
          })),
        })),
        siteTexts: {
          ...state.siteTexts,
          announcementBar: {
            ...state.siteTexts.announcementBar,
            bgColor: upgradeHex(state.siteTexts.announcementBar.bgColor),
            textColor: upgradeHex(state.siteTexts.announcementBar.textColor),
          },
        },
      }
    : state;

  return base;
}

// The home hero "learn more" CTA pointed to the ring page; it must open the products page.
function migrateHomeHeroCta(state: CmsState): CmsState {
  return {
    ...state,
    sections: state.sections.map((section) =>
      section.id === 'home-hero' && (section.primaryCta?.targetRoute === '#/zikr-ring' || section.primaryCta?.targetRoute === '/zikr-ring')
        ? { ...section, primaryCta: { ...section.primaryCta, targetRoute: '/shop' } }
        : section
    ),
  };
}

// The duo bundle was removed from the store. Drop its saved section, product and media,
// and put the design philosophy section in the bundle card slot.
const REMOVED_DUO_ID = 'complete-faith-duo';
const REMOVED_DUO_SECTION_ID = 'home-promo-duo';
const PHILOSOPHY_SECTION_ID = 'home-promo-philosophy';

function isRemovedDuoRoute(target?: string): boolean {
  if (!target) return false;
  return target.includes(REMOVED_DUO_ID) || target.includes('/bundles');
}

function migrateRemoveDuoBundle(state: CmsState): CmsState {
  const defaultPhilosophy = DEFAULT_CMS_SECTIONS.find((s) => s.id === PHILOSOPHY_SECTION_ID)!;
  const hasPhilosophy = state.sections.some((s) => s.id === PHILOSOPHY_SECTION_ID);

  const sections = state.sections
    .filter((section) => {
      if (section.id === REMOVED_DUO_SECTION_ID) return false;
      if (isRemovedDuoRoute(section.primaryCta?.targetRoute)) return false;
      if (isRemovedDuoRoute(section.secondaryCta?.targetRoute)) return false;
      return true;
    })
    .map((section) => {
      if (section.id === PHILOSOPHY_SECTION_ID) {
        return {
          ...section,
          sortOrder: 3,
          span: 'half' as const,
          eyebrow: { ...defaultPhilosophy.eyebrow },
          headline: { ...defaultPhilosophy.headline },
          body: { ...defaultPhilosophy.body },
          primaryCta: defaultPhilosophy.primaryCta ? { ...defaultPhilosophy.primaryCta } : undefined,
          secondaryCta: undefined,
        };
      }
      return section;
    });

  if (!hasPhilosophy) {
    sections.push({ ...defaultPhilosophy });
  }

  return {
    ...state,
    products: state.products.filter(
      (product) =>
        product.id !== REMOVED_DUO_ID &&
        product.slug !== REMOVED_DUO_ID &&
        (product.category as string) !== 'bundle'
    ),
    media: state.media.filter((item) => item.id !== 'duo-sculpture' && !item.url.includes('concept_duo_sculpture')),
    sections,
  };
}

// Saved states created before the ecosystem page became editable have no ecosystem sections;
// add the defaults once so the page keeps its content and can be edited in Admin.
function migrateEnsureEcosystemSections(state: CmsState): CmsState {
  if (state.sections.some((s) => s.pageKey === 'ecosystem')) return state;
  const defaults = DEFAULT_CMS_SECTIONS.filter((s) => s.pageKey === 'ecosystem');
  if (defaults.length === 0) return state;
  return { ...state, sections: [...state.sections, ...defaults.map((s) => ({ ...s }))] };
}

function readFileAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

// Uploaded images are stored inline in the CMS state (base64), so shrink them first
// to keep the browser storage small.
const IMAGE_MAX_EDGE = 1600;
const IMAGE_QUALITY = 0.8;

async function readOptimizedImageAsDataUrl(file: File): Promise<string> {
  const raw = await readFileAsDataUrl(file);
  if (file.type === 'image/gif') return raw;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, IMAGE_MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return raw;
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/webp', IMAGE_QUALITY)
    );
    if (!blob) return raw;
    const compressed = await readFileAsDataUrl(blob);
    return compressed.length < raw.length ? compressed : raw;
  } catch {
    return raw;
  }
}

export function CmsProvider({ children }: { children: ReactNode }) {
  const authMode: CmsAuthMode = isRemoteApiConfigured() ? 'api' : 'local-preview';

  const [cms, setCms] = useState<CmsState>(() => {
    if (authMode === 'api') {
      const initial = createDefaultCmsState();
      return { ...initial, categories: [], products: [], sections: [], media: [] };
    }
    if (typeof window === 'undefined') return createDefaultCmsState();
    const stored = readStoredCmsState();
    if (!stored) return createDefaultCmsState();
    return migrateEnsureEcosystemSections(migrateRemoveDuoBundle(migrateHomeHeroCta(migrateLegacyPalette(stored))));
  });

  const [session, setSession] = useState<CmsSession | null>(() => {
    if (typeof window === 'undefined') return null;
    if (authMode === 'api') return readStoredSession();
    return readStoredSession();
  });

  const [loading, setLoading] = useState<boolean>(authMode === 'api');
  const [ready, setReady] = useState(authMode !== 'api');
  const [saving, setSaving] = useState(false);
  const [lastError, setLastError] = useState<string | null>(null);

  // Sync live theme colors to CSS variables
  useEffect(() => {
    applyThemeCssVariables(cms.theme);
  }, [cms.theme]);

  // Large states are kept in IndexedDB (see writeStoredCmsState); load them when localStorage is empty.
  useEffect(() => {
    if (authMode !== 'local-preview') return;
    if (readStoredCmsState()) return;
    let active = true;
    readStoredCmsStateAsync()
      .then((stored) => {
        if (!active || !stored) return;
        setCms(migrateEnsureEcosystemSections(migrateRemoveDuoBundle(migrateHomeHeroCta(migrateLegacyPalette(stored)))));
      })
      .catch(() => {
        // Ignore fallback read errors
      });
    return () => {
      active = false;
    };
  }, [authMode]);

  // Load initial state from remote .NET 10 API when configured
  useEffect(() => {
    if (authMode !== 'api') return;
    let active = true;
    setLoading(true);
    fetchCmsFromApi()
      .then((remote) => {
        if (!active) return;
        setCms(remote);
        setReady(true);
      })
      .catch((err) => {
        if (!active) return;
        setLastError(err instanceof Error ? err.message : 'Unable to load storefront data.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authMode]);

  const clearError = useCallback(() => setLastError(null), []);

  const persistState = useCallback(
    async (next: CmsState): Promise<CmsState> => {
      const stamped: CmsState = {
        ...next,
        updatedAtIso: new Date().toISOString(),
      };
      setSaving(true);
      setLastError(null);
      try {
        if (authMode === 'api') {
          if (!session?.token) {
            throw new Error('Admin authentication required.');
          }
          const saved = await saveCmsStateApi(cms, stamped, session.token);
          setCms(saved);
          return saved;
        }
        setCms(stamped);
        await writeStoredCmsState(stamped);
        return stamped;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to save changes.';
        setLastError(message);
        throw err;
      } finally {
        setSaving(false);
      }
    },
    [authMode, session, cms]
  );

  const loginAdmin = useCallback(async (email: string, password: string) => {
    setLastError(null);
    const nextSession = await loginAdminApi(email, password);
    setSession(nextSession);
    writeStoredSession(nextSession);
  }, []);

  const enterLocalPreviewAdmin = useCallback(() => {
    const previewSession: CmsSession = {
      token: 'local-preview-session',
      email: 'abdallah666mo@gmail.com',
      displayName: 'iQibla Admin',
      role: 'Admin',
      expiresAtIso: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    };
    setSession(previewSession);
    writeStoredSession(previewSession);
  }, []);

  const logoutAdmin = useCallback(() => {
    setSession(null);
    writeStoredSession(null);
  }, []);

  const updateTheme = useCallback(
    async (theme: CmsTheme) => {
      await persistState({ ...cms, theme });
    },
    [cms, persistState]
  );

  const updateSiteTexts = useCallback(
    async (siteTexts: CmsSiteTexts) => {
      await persistState({ ...cms, siteTexts });
    },
    [cms, persistState]
  );

  const upsertCategory = useCallback(
    async (category: CmsCategory) => {
      const exists = cms.categories.some((c) => c.id === category.id);
      const nextCategories = exists
        ? cms.categories.map((c) => (c.id === category.id ? category : c))
        : [...cms.categories, { ...category, sortOrder: cms.categories.length }];
      await persistState({ ...cms, categories: nextCategories });
    },
    [cms, persistState]
  );

  const deleteCategory = useCallback(
    async (id: string) => {
      const nextCategories = cms.categories
        .filter((c) => c.id !== id)
        .map((c, idx) => ({ ...c, sortOrder: idx }));
      await persistState({ ...cms, categories: nextCategories });
    },
    [cms, persistState]
  );

  const reorderCategories = useCallback(
    async (orderedIds: string[]) => {
      const map = new Map<string, CmsCategory>(cms.categories.map((c) => [c.id, c]));
      const next = orderedIds
        .map((id, idx) => {
          const item = map.get(id);
          return item ? { ...item, sortOrder: idx } : null;
        })
        .filter((c): c is CmsCategory => Boolean(c));
      await persistState({ ...cms, categories: next });
    },
    [cms, persistState]
  );

  const upsertProduct = useCallback(
    async (product: CmsProduct) => {
      const exists = cms.products.some((p) => p.id === product.id);
      const nextProducts = exists
        ? cms.products.map((p) => (p.id === product.id ? product : p))
        : [...cms.products, { ...product, sortOrder: cms.products.length }];

      // Keep matching category's productSlugs synced automatically when a product is created/updated
      let targetCatSlug: 'watches' | 'tasbih-rings' | 'other-accessories' | null = null;
      if (product.category === 'qwatch') targetCatSlug = 'watches';
      if (product.category === 'zikr-ring') targetCatSlug = 'tasbih-rings';
      if (product.category === 'accessory') targetCatSlug = 'other-accessories';

      const nextCategories = cms.categories.map((cat) => {
        if (targetCatSlug && cat.slug === targetCatSlug) {
          if (!cat.productSlugs.includes(product.slug)) {
            return { ...cat, productSlugs: [...cat.productSlugs, product.slug] };
          }
        }
        return cat;
      });

      await persistState({ ...cms, products: nextProducts, categories: nextCategories });
    },
    [cms, persistState]
  );

  const deleteProduct = useCallback(
    async (id: string) => {
      const target = cms.products.find((p) => p.id === id);
      const nextProducts = cms.products
        .filter((p) => p.id !== id)
        .map((p, idx) => ({ ...p, sortOrder: idx }));
      const nextCategories = target
        ? cms.categories.map((cat) => ({
            ...cat,
            productSlugs: cat.productSlugs.filter((s) => s !== target.slug),
          }))
        : cms.categories;
      await persistState({ ...cms, products: nextProducts, categories: nextCategories });
    },
    [cms, persistState]
  );

  const reorderProducts = useCallback(
    async (orderedIds: string[]) => {
      const map = new Map(cms.products.map((p) => [p.id, p]));
      const next = orderedIds
        .map((id, idx) => {
          const item = map.get(id);
          return item ? { ...item, sortOrder: idx } : null;
        })
        .filter((p): p is CmsProduct => Boolean(p));
      await persistState({ ...cms, products: next });
    },
    [cms, persistState]
  );

  const upsertSection = useCallback(
    async (section: CmsSection) => {
      const exists = cms.sections.some((s) => s.id === section.id);
      const nextSections = exists
        ? cms.sections.map((s) => (s.id === section.id ? section : s))
        : [...cms.sections, section];
      await persistState({ ...cms, sections: nextSections });
    },
    [cms, persistState]
  );

  const deleteSection = useCallback(
    async (id: string) => {
      const nextSections = cms.sections.filter((s) => s.id !== id);
      await persistState({ ...cms, sections: nextSections });
    },
    [cms, persistState]
  );

  const reorderSections = useCallback(
    async (pageKey: CmsSectionPageKey, orderedIds: string[]) => {
      const orderMap = new Map(orderedIds.map((id, idx) => [id, idx]));
      const nextSections = cms.sections.map((s) => {
        if (s.pageKey !== pageKey) return s;
        const nextOrder = orderMap.get(s.id);
        return nextOrder !== undefined ? { ...s, sortOrder: nextOrder } : s;
      });
      await persistState({ ...cms, sections: nextSections });
    },
    [cms, persistState]
  );

  const addMediaItem = useCallback(
    async (item: CmsMediaItem) => {
      await persistState({ ...cms, media: [item, ...cms.media] });
    },
    [cms, persistState]
  );

  const uploadMediaFile = useCallback(
    async (
      file: File,
      title: string,
      category: CmsMediaItem['category']
    ): Promise<CmsMediaItem> => {
      const allowedImages = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
      const isVideo = isVideoFile(file);
      const videoMime = isVideo ? resolveSupportedVideoMime(file) : null;
      if (isVideo) {
        if (!videoMime) {
          throw new Error(
            'صيغة الفيديو غير مدعومة. حوّل الفيديو لـ MP4 (H.264) أو WEBM أو OGG ثم ارفعه تاني. / Unsupported video format. Convert the video to MP4 (H.264), WEBM, or OGG and upload again.'
          );
        }
        const maxVideoMb = authMode === 'api' ? 100 : 25;
        if (file.size > maxVideoMb * 1024 * 1024) {
          throw new Error(
            `حجم الفيديو يجب أن يكون ${maxVideoMb} ميجابايت أو أقل. / Video size must be ${maxVideoMb} MB or less.`
          );
        }
      } else {
        if (!allowedImages.includes(file.type)) {
          throw new Error(
            'مسموح فقط بصور PNG أو JPEG أو WEBP أو GIF، أو فيديو MP4 أو WEBM أو OGG. / Only PNG, JPEG, WEBP, GIF images and MP4, WEBM, OGG videos are allowed.'
          );
        }
        if (file.size > 5 * 1024 * 1024) {
          throw new Error('حجم الصورة يجب أن يكون 5 ميجابايت أو أقل. / Image size must be 5 MB or less.');
        }
      }
      if (authMode === 'api') {
        if (!session?.token) throw new Error('Admin authentication required.');
        const uploaded = await uploadMediaApi(file, title, category, session.token);
        const item: CmsMediaItem = {
          id: uploaded.id,
          title: uploaded.title,
          url: uploaded.url,
          category,
          createdAtIso: uploaded.createdAtIso,
        };
        setCms((prev) => ({ ...prev, media: [item, ...prev.media] }));
        return item;
      }
      // Images are compressed to WebP. Videos are stored as they are, with a correct video/* type
      // so the browser treats them as video even when the file had no type.
      let dataUrl: string;
      if (isVideo) {
        const typedFile = file.type === videoMime ? file : new Blob([file], { type: videoMime ?? 'video/mp4' });
        dataUrl = await readFileAsDataUrl(typedFile);
      } else {
        dataUrl = await readOptimizedImageAsDataUrl(file);
      }
      const item: CmsMediaItem = {
        id: `media-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        title: title.trim() || file.name,
        url: dataUrl,
        category,
        createdAtIso: new Date().toISOString(),
      };
      await persistState({ ...cms, media: [item, ...cms.media] });
      return item;
    },
    [authMode, cms, persistState, session]
  );

  const deleteMediaItem = useCallback(
    async (id: string) => {
      await persistState({ ...cms, media: cms.media.filter((m) => m.id !== id) });
    },
    [cms, persistState]
  );

  const resetToDefaults = useCallback(async () => {
    const fresh = createDefaultCmsState();
    await persistState(fresh);
  }, [persistState]);

  const importJsonState = useCallback(
    async (jsonString: string) => {
      const parsed = JSON.parse(jsonString) as CmsState;
      if (!parsed || !parsed.theme || !parsed.siteTexts || !Array.isArray(parsed.products)
        || !Array.isArray(parsed.sections) || !Array.isArray(parsed.categories) || !Array.isArray(parsed.media)) {
        throw new Error('Invalid CMS JSON structure.');
      }
      if (authMode === 'api') {
        if (!session?.token) throw new Error('Admin authentication required.');
        const token = session.token;
        const prepared = await prepareCmsForRemoteImport(parsed, async (file, title, category) => {
          const uploaded = await uploadMediaApi(file, title, category, token);
          return { ...uploaded, category };
        });
        await persistState(prepared);
      } else {
        await persistState(parsed);
      }
    },
    [authMode, session, persistState]
  );

  const exportJsonState = useCallback(() => JSON.stringify(cms, null, 2), [cms]);

  const visibleCategories = useMemo(
    () => [...cms.categories].filter((c) => c.visible).sort((a, b) => a.sortOrder - b.sortOrder),
    [cms.categories]
  );

  const visibleProducts = useMemo(
    () => [...cms.products].filter((p) => p.visible).sort((a, b) => a.sortOrder - b.sortOrder),
    [cms.products]
  );

  const getCategoryBySlug = useCallback(
    (slug: string) => cms.categories.find((c) => c.slug === slug),
    [cms.categories]
  );

  const getProductBySlug = useCallback(
    (slug: string) => cms.products.find((p) => p.slug === slug),
    [cms.products]
  );

  const getProductById = useCallback(
    (id: string) => cms.products.find((p) => p.id === id),
    [cms.products]
  );

  const getProductsForCategory = useCallback(
    (category: CmsCategory) =>
      category.productSlugs
        .map((slug) => cms.products.find((p) => p.slug === slug && p.visible))
        .filter((p): p is CmsProduct => Boolean(p)),
    [cms.products]
  );

  const getSectionsForPage = useCallback(
    (pageKey: CmsSectionPageKey, includeHidden = false) =>
      cms.sections
        .filter((s) => s.pageKey === pageKey && (includeHidden || s.visible))
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [cms.sections]
  );

  const value = useMemo<CmsContextValue>(
    () => ({
      cms,
      authMode,
      session,
      loading,
      ready,
      saving,
      lastError,
      clearError,
      visibleCategories,
      visibleProducts,
      getCategoryBySlug,
      getProductBySlug,
      getProductById,
      getProductsForCategory,
      getSectionsForPage,
      loginAdmin,
      enterLocalPreviewAdmin,
      logoutAdmin,
      saveAll: persistState,
      updateTheme,
      updateSiteTexts,
      upsertCategory,
      deleteCategory,
      reorderCategories,
      upsertProduct,
      deleteProduct,
      reorderProducts,
      upsertSection,
      deleteSection,
      reorderSections,
      addMediaItem,
      uploadMediaFile,
      deleteMediaItem,
      resetToDefaults,
      importJsonState,
      exportJsonState,
    }),
    [
      cms,
      authMode,
      session,
      loading,
      ready,
      saving,
      lastError,
      clearError,
      visibleCategories,
      visibleProducts,
      getCategoryBySlug,
      getProductBySlug,
      getProductById,
      getProductsForCategory,
      getSectionsForPage,
      loginAdmin,
      enterLocalPreviewAdmin,
      logoutAdmin,
      persistState,
      updateTheme,
      updateSiteTexts,
      upsertCategory,
      deleteCategory,
      reorderCategories,
      upsertProduct,
      deleteProduct,
      reorderProducts,
      upsertSection,
      deleteSection,
      reorderSections,
      addMediaItem,
      uploadMediaFile,
      deleteMediaItem,
      resetToDefaults,
      importJsonState,
      exportJsonState,
    ]
  );

  return <CmsContext.Provider value={value}>{children}</CmsContext.Provider>;
}

export function useCms(): CmsContextValue {
  const ctx = useContext(CmsContext);
  if (!ctx) throw new Error('useCms must be used inside CmsProvider');
  return ctx;
}
