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
  CartItem,
  Locale,
  OrderCustomerDetails,
  OrderRecord,
  RoutePath,
} from '../types/store';
import { INTEGRATION_FLAGS } from '../config/integration';
import { EGYPT_GOVERNORATES } from '../config/shipping';
import { getVariantById } from '../data/products';
import { getUi } from '../i18n/translations';
import { useCms } from './CmsContext';
import {
  addOrIncrementCartItem,
  calculateCartCount,
  calculateOrderTotals,
  calculateSubtotal,
  generateOrderNumber,
  makeCartKey,
  normalizeEgyptianPhone,
  updateCartItemQuantity,
} from '../utils/commerce';
import { isAdminPathname, parseLocationToRoute, routeToHash } from '../utils/router';

interface AddToCartInput {
  productId: string;
  variantId: string;
  quantity?: number;
  ringSize?: number;
  bundleConfig?: {
    ringVariantId: string;
    watchVariantId: string;
  };
  openDrawer?: boolean;
}

interface AppContextValue {
  locale: Locale;
  isRtl: boolean;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  ui: ReturnType<typeof getUi>;

  route: RoutePath;
  navigate: (route: RoutePath) => void;

  cart: CartItem[];
  cartCount: number;
  cartSubtotalEgp: number;
  addToCart: (input: AddToCartInput) => void;
  setItemQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;

  orders: OrderRecord[];
  submitOrder: (customer: OrderCustomerDetails) => OrderRecord;

  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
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
  const { getProductById } = useCms();

  const [locale, setLocaleState] = useState<Locale>(() => {
    if (typeof window === 'undefined') return 'ar';
    const saved = readLocalStorage<Locale>(INTEGRATION_FLAGS.storageKeys.locale, 'ar');
    return saved === 'en' ? 'en' : 'ar';
  });

  const [route, setRoute] = useState<RoutePath>(() => {
    if (typeof window === 'undefined') return { name: 'home' };
    return parseLocationToRoute(window.location.pathname, window.location.hash);
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    if (typeof window === 'undefined') return [];
    return readLocalStorage<CartItem[]>(INTEGRATION_FLAGS.storageKeys.cart, []);
  });

  const [orders, setOrders] = useState<OrderRecord[]>(() => {
    if (typeof window === 'undefined') return [];
    return readLocalStorage<OrderRecord[]>(INTEGRATION_FLAGS.storageKeys.orders, []);
  });

  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickViewProductId, setQuickViewProductId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const isRtl = locale === 'ar';
  const ui = useMemo(() => getUi(locale), [locale]);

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

  // Sync cart and orders to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(INTEGRATION_FLAGS.storageKeys.cart, JSON.stringify(cart));
    } catch {
      // Ignore storage quota issues
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(INTEGRATION_FLAGS.storageKeys.orders, JSON.stringify(orders));
    } catch {
      // Ignore storage quota issues
    }
  }, [orders]);

  // Listen to browser hash & popstate navigation (supports direct /Admin pathname)
  useEffect(() => {
    const handleNavChange = () => {
      setRoute(parseLocationToRoute(window.location.pathname, window.location.hash));
      setCartDrawerOpen(false);
      setSearchOpen(false);
      setQuickViewProductId(null);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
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
    const nextHash = routeToHash(nextRoute);
    setCartDrawerOpen(false);
    setSearchOpen(false);
    setQuickViewProductId(null);

    if (nextRoute.name === 'admin') {
      if (!isAdminPathname(window.location.pathname)) {
        window.history.pushState({}, '', '/Admin');
      }
      setRoute(nextRoute);
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }

    if (isAdminPathname(window.location.pathname)) {
      window.history.pushState({}, '', `/${nextHash}`);
      setRoute(nextRoute);
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }

    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    } else {
      setRoute(nextRoute);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const addToCart = useCallback(
    ({
      productId,
      variantId,
      quantity = 1,
      ringSize,
      bundleConfig,
      openDrawer = true,
    }: AddToCartInput) => {
      const product = getProductById(productId);
      if (!product) return;
      const variant = getVariantById(product, variantId);
      if (variant.availability === 'coming-soon') return;

      const key = makeCartKey(productId, variant.id, ringSize, bundleConfig);
      setCart((prev) =>
        addOrIncrementCartItem(prev, {
          key,
          productId: product.id,
          variantId: variant.id,
          quantity,
          ringSize,
          bundleConfig,
          unitPriceEgp: variant.priceEgp,
        })
      );
      if (openDrawer) {
        setCartDrawerOpen(true);
      } else {
        showToast(ui.pdp.addedToBag);
      }
    },
    [getProductById, showToast, ui.pdp.addedToBag]
  );

  const setItemQuantity = useCallback((key: string, quantity: number) => {
    setCart((prev) => updateCartItemQuantity(prev, key, quantity));
  }, []);

  const removeItem = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const submitOrder = useCallback(
    (customer: OrderCustomerDetails): OrderRecord => {
      const gov = EGYPT_GOVERNORATES.find((g) => g.id === customer.governorateId) ?? EGYPT_GOVERNORATES[0];
      const { subtotalEgp, shippingEgp, totalEgp } = calculateOrderTotals(cart, gov);
      const nowIso = new Date().toISOString();
      const orderNumber = generateOrderNumber();

      const itemsSnapshot = cart.map((item) => {
        const product = getProductById(item.productId)!;
        const variant = getVariantById(product, item.variantId);
        let variantLabel = variant.colorName;
        if (item.bundleConfig) {
          const ringProduct = getProductById('zikr-ring-jood-lite');
          const watchProduct = getProductById('qwatch-s6-lite');
          const ringVar = ringProduct ? getVariantById(ringProduct, item.bundleConfig.ringVariantId) : null;
          const watchVar = watchProduct ? getVariantById(watchProduct, item.bundleConfig.watchVariantId) : null;
          if (ringVar && watchVar) {
            variantLabel = {
              ar: `خاتم ${ringVar.colorName.ar} + ساعة ${watchVar.colorName.ar}`,
              en: `${ringVar.colorName.en} Ring + ${watchVar.colorName.en} Watch`,
            };
          }
        }
        return {
          key: item.key,
          productId: product.id,
          productSlug: product.slug,
          productName: product.name,
          variantId: variant.id,
          variantLabel,
          image: variant.image,
          quantity: item.quantity,
          unitPriceEgp: item.unitPriceEgp,
          ringSize: item.ringSize,
        };
      });

      const order: OrderRecord = {
        orderNumber,
        createdAtIso: nowIso,
        status: 'confirmed',
        paymentMethod: 'cod',
        customer: {
          ...customer,
          phone: normalizeEgyptianPhone(customer.phone),
        },
        governorateName: gov.name,
        estimatedDays: gov.estimatedDays,
        items: itemsSnapshot,
        subtotalEgp,
        shippingEgp,
        totalEgp,
        isDemoRecord: true,
        timeline: [
          {
            status: 'confirmed',
            timestampIso: nowIso,
            completed: true,
            note: {
              ar: 'تم حفظ الطلب محلياً في متصفحك (معاينة أمامية).',
              en: 'Saved locally in your browser (frontend preview mode).',
            },
          },
          {
            status: 'preparing',
            completed: false,
            note: {
              ar: 'بانتظار تجهيز وفحص الجهاز',
              en: 'Pending inspection and preparation',
            },
          },
          {
            status: 'dispatched',
            completed: false,
          },
          {
            status: 'out-for-delivery',
            completed: false,
          },
          {
            status: 'delivered',
            completed: false,
            note: {
              ar: 'الدفع نقداً عند الاستلام',
              en: 'Cash on Delivery upon arrival',
            },
          },
        ],
      };

      setOrders((prev) => [order, ...prev]);
      setCart([]);
      return order;
    },
    [cart, getProductById]
  );

  const cartCount = useMemo(() => calculateCartCount(cart), [cart]);
  const cartSubtotalEgp = useMemo(() => calculateSubtotal(cart), [cart]);

  const value = useMemo<AppContextValue>(
    () => ({
      locale,
      isRtl,
      setLocale,
      toggleLocale,
      ui,
      route,
      navigate,
      cart,
      cartCount,
      cartSubtotalEgp,
      addToCart,
      setItemQuantity,
      removeItem,
      clearCart,
      orders,
      submitOrder,
      cartDrawerOpen,
      setCartDrawerOpen,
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
      cart,
      cartCount,
      cartSubtotalEgp,
      addToCart,
      setItemQuantity,
      removeItem,
      clearCart,
      orders,
      submitOrder,
      cartDrawerOpen,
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
