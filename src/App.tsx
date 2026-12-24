import { AppProvider, useApp } from './context/AppContext';
import { CmsProvider, useCms } from './context/CmsContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { SearchOverlay } from './components/SearchOverlay';
import { QuickViewModal } from './components/QuickViewModal';
import { HomePage } from './pages/HomePage';
import { CategoryPage } from './pages/CategoryPage';
import { ProductExperiencePage } from './pages/ProductExperiencePage';
import { EcosystemPage } from './pages/EcosystemPage';
import { BuyPage } from './pages/BuyPage';
import { ShopPage } from './pages/ShopPage';
import { ComparePage } from './pages/ComparePage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { ConfirmationPage } from './pages/ConfirmationPage';
import { TrackingPage } from './pages/TrackingPage';
import { AboutPage } from './pages/AboutPage';
import { SupportPage } from './pages/SupportPage';
import { SearchPage } from './pages/SearchPage';
import { PolicyPage } from './pages/PolicyPage';
import { AdminPage } from './pages/AdminPage';
import { LocalPreviewBackup } from './components/admin/LocalPreviewBackup';

function AppShell() {
  const { route, toastMessage, isRtl } = useApp();
  const { ready, loading, lastError } = useCms();

  if (!ready) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center gap-4 px-6 text-center" dir="rtl">
        {loading ? (
          <img
            src="/brand/icon-192.png"
            alt="iQibla"
            role="status"
            aria-label="جاري تحميل محتوى الموقع..."
            width={96}
            height={96}
            className="w-24 h-24 rounded-2xl animate-pulse"
          />
        ) : (
          <p role="status">تعذر تحميل محتوى الموقع من الخادم.</p>
        )}
        {!loading && (
          <>
            {lastError && <p className="text-sm text-[#6E6A66]">{lastError}</p>}
            <button type="button" onClick={() => window.location.reload()} className="rounded-full bg-[#0C141C] px-6 py-3 text-white">
              إعادة المحاولة
            </button>
            {route.name === 'admin' && <LocalPreviewBackup isRtl={isRtl} />}
          </>
        )}
      </main>
    );
  }

  if (route.name === 'admin') {
    return (
      <>
        <AdminPage />
        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[80] px-5 py-2.5 rounded-full bg-[#0C141C] text-white text-xs font-medium shadow-[0_12px_32px_rgba(5,9,13,0.28)] animate-page-enter"
          >
            {toastMessage}
          </div>
        )}
      </>
    );
  }

  const renderPage = () => {
    switch (route.name) {
      case 'home':
        return <HomePage />;
      case 'category':
        return <CategoryPage slug={route.slug} />;
      case 'zikr-ring':
        return <ProductExperiencePage slug="zikr-ring-jood-lite" />;
      case 'qwatch':
        return <ProductExperiencePage slug="qwatch-s6-lite" />;
      case 'ecosystem':
        return <EcosystemPage />;
      case 'product':
        return <ProductExperiencePage slug={route.slug} />;
      case 'buy':
        return <BuyPage slug={route.slug} />;
      case 'shop':
        return <ShopPage initialCategory={route.category} />;
      case 'compare':
        return <ComparePage />;
      case 'cart':
        return <CartPage />;
      case 'checkout':
        return <CheckoutPage />;
      case 'confirmation':
        return <ConfirmationPage orderNumber={route.orderNumber} />;
      case 'tracking':
        return <TrackingPage initialOrderNumber={route.orderNumber} />;
      case 'about':
        return <AboutPage />;
      case 'support':
        return <SupportPage initialSection={route.section} />;
      case 'search':
        return <SearchPage initialQuery={route.query} />;
      case 'policy':
        return <PolicyPage type={route.type} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-alabaster,#FFFFFF)] text-[var(--color-obsidian,#0C141C)]">
      <Header />
      <main className="flex-1">{renderPage()}</main>
      <Footer />

      <CartDrawer />
      <SearchOverlay />
      <QuickViewModal />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-[#0C141C] text-white text-xs font-medium shadow-[0_12px_32px_rgba(5,9,13,0.28)] animate-page-enter"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <CmsProvider>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </CmsProvider>
  );
}
