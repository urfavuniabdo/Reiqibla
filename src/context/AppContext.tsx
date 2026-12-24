import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Locale, OrderRecord, RoutePath } from '../types/store';
import { INTEGRATION_FLAGS } from '../config/integration';
import { getUi } from '../i18n/translations';
import { getUiWithOverrides } from '../i18n/copyOverrides';
import { useCms } from './CmsContext';
import { legacyRouteRedirect, parseLocationToRoute, routeToPath } from '../utils/router';

interface AppContextValue {
  locale: Locale;
  isRtl: boolean;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  ui: ReturnType<typeof getUi>;

  route: RoutePath;
  navigate: (route: RoutePath) => void;

  orders: OrderRecord[];

  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  quickViewProductId: string | null;
  setQuickViewProductId: (productId: string | null) => void;

  toastMessage: string | null;
  showToast: (message: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function readLocalStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const { cms } = useCms();

  const [locale, setLocaleState] = useState<Locale>(() => {
    if (typeof window === 'undefined') return 'ar';
    const saved = readLocalStorage<Locale>(INTEGRATION_FLAGS.storageKeys.locale, 'ar');
    return saved === 'en' ? 'en' : 'ar';
  });

  const [route, setRoute] = useState<RoutePath>(() => {
    if (typeof window === 'undefined') return { name: 'home' };
    return parseLocationToRoute(window.location.pathname, window.location.hash, window.location.search);
  });

  const [orders] = useState<OrderRecord[]>(() => {
    if (typeof window === 'undefined') return [];
    return readLocalStorage<OrderRecord[]>(INTEGRATION_FLAGS.storageKeys.orders, []);
  });

  const [searchOpen, setSearchOpen] = useState(false);
  const [quickViewProductId, setQuickViewProductId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const isRtl = locale === 'ar';
  const ui = useMemo(() => getUiWithOverrides(locale, cms.siteTexts.copyOverrides), [locale, cms.siteTexts.copyOverrides]);

  // Sync HTML lang/dir attributes immediately
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    try {
      window.localStorage.setItem(INTEGRATION_FLAGS.storageKeys.locale, JSON.stringify(locale));
    } catch {
      // Ignore storage quota issues
    }
  }, [locale, isRtl]);

  // Restore routes on Back/Forward and replace legacy hash links on arrival.
  useEffect(() => {
    const handleNavChange = () => {
      const redirect = legacyRouteRedirect(window.location.pathname, window.location.hash);
      if (redirect) window.history.replaceState({}, '', redirect);
      setRoute(parseLocationToRoute(window.location.pathname, window.location.hash, window.location.search));
      setSearchOpen(false);
      setQuickViewProductId(null);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    if (legacyRouteRedirect(window.location.pathname, window.location.hash)) handleNavChange();
    window.addEventListener('hashchange', handleNavChange);
    window.addEventListener('popstate', handleNavChange);
    return () => {
      window.removeEventListener('hashchange', handleNavChange);
      window.removeEventListener('popstate', handleNavChange);
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
  }, []);

  const toggleLocale = useCallback(() => {
    setLocaleState((prev) => (prev === 'ar' ? 'en' : 'ar'));
  }, []);

  const navigate = useCallback((nextRoute: RoutePath) => {
    const nextPath = routeToPath(nextRoute);
    setSearchOpen(false);
    setQuickViewProductId(null);

    const currentPath = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (currentPath !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      locale,
      isRtl,
      setLocale,
      toggleLocale,
      ui,
      route,
      navigate,
      orders,
      searchOpen,
      setSearchOpen,
      quickViewProductId,
      setQuickViewProductId,
      toastMessage,
      showToast,
    }),
    [
      locale,
      isRtl,
      setLocale,
      toggleLocale,
      ui,
      route,
      navigate,
      orders,
      searchOpen,
      quickViewProductId,
      toastMessage,
      showToast,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
