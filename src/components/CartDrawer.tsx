import { useEffect } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useCms } from '../context/CmsContext';
import { getVariantById } from '../data/products';
import { SHIPPING_CONFIG } from '../config/shipping';
import { formatCurrency, t } from '../utils/format';
import { SmartImage } from './SmartImage';

export function CartDrawer() {
  const {
    locale,
    ui,
    cart,
    cartCount,
    cartSubtotalEgp,
    cartDrawerOpen,
    setCartDrawerOpen,
    setItemQuantity,
    removeItem,
    navigate,
  } = useApp();
  const { getProductById } = useCms();

  useEffect(() => {
    if (!cartDrawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCartDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cartDrawerOpen, setCartDrawerOpen]);

  if (!cartDrawerOpen) return null;

  const remainingForFree = Math.max(0, SHIPPING_CONFIG.freeShippingThresholdEgp - cartSubtotalEgp);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0C141C]/40 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={ui.cart.title}
      onClick={() => setCartDrawerOpen(false)}
    >
      <div
        className="w-full max-w-md h-full bg-[#FAF9F6] shadow-[0_24px_64px_rgba(12,20,28,0.22)] flex flex-col animate-drawer-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#0C141C]/[0.08] flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#0C141C]">{ui.cart.title}</h2>
            <p className="text-xs text-[#6E767E] tabular-nums">
              {cartCount === 1 ? ui.cart.itemCountSingle : `${cartCount} ${ui.cart.itemCountPlural}`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCartDrawerOpen(false)}
            aria-label={ui.nav.close}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#0C141C] hover:bg-[#0C141C]/[0.06] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free shipping threshold progress */}
        {cart.length > 0 && (
          <div className="px-6 py-3 bg-[#F3EFE6]/70 border-b border-[#0C141C]/[0.06]">
            <p className="text-xs text-[#565F67]">
              {remainingForFree === 0
                ? ui.cart.freeShippingUnlocked
                : ui.cart.freeShippingProgress.replace(
                    '{amount}',
                    formatCurrency(remainingForFree, locale)
                  )}
            </p>
            <div className="mt-2 h-1 w-full rounded-full bg-[#0C141C]/[0.08] overflow-hidden">
              <div
                className="h-full bg-[#C89E46] transition-all duration-300"
                style={{
                  width: `${Math.min(100, (cartSubtotalEgp / SHIPPING_CONFIG.freeShippingThresholdEgp) * 100)}%`,
                }}
              />
            </div>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-4">
              <div className="w-14 h-14 rounded-full bg-[#F3EFE6] flex items-center justify-center text-[#8C6A24] mb-4">
                <ShoppingBag className="w-6 h-6" strokeWidth={1.6} />
              </div>
              <p className="text-lg font-semibold text-[#0C141C]">{ui.cart.emptyTitle}</p>
              <p className="text-sm text-[#565F67] mt-1.5 max-w-xs">{ui.cart.emptyBody}</p>
              <button
                type="button"
                onClick={() => navigate({ name: 'shop', category: 'all' })}
                className="mt-6 h-11 px-6 rounded-full bg-[#0C141C] text-white text-sm font-medium hover:bg-[#16222E] transition-colors"
              >
                {ui.cart.browseShop}
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#0C141C]/[0.07]">
              {cart.map((item) => {
                const product = getProductById(item.productId);
                if (!product) return null;
                const variant = getVariantById(product, item.variantId);
                return (
                  <li key={item.key} className="py-4 first:pt-0 flex gap-4">
                    <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0">
                      <SmartImage
                        src={variant.image}
                        alt={t(product.name, locale)}
                        tintClass={variant.tintClass}
                        tone="dark"
                        className="w-full h-full"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold text-[#0C141C] truncate">
                          {t(product.name, locale)}
                        </h3>
                        <button
                          type="button"
                          onClick={() => removeItem(item.key)}
                          aria-label={`${ui.cart.remove} ${t(product.name, locale)}`}
                          className="text-[#6E767E] hover:text-[#0C141C] p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-[#565F67] mt-0.5">
                        {t(variant.colorName, locale)}
                        {item.ringSize ? ` · ${ui.cart.size} ${item.ringSize}` : ''}
                      </p>

                      <div className="mt-3 flex items-center justify-between gap-3">
                        <div className="inline-flex items-center rounded-full bg-white border border-[#0C141C]/[0.1] h-8 px-1">
                          <button
                            type="button"
                            onClick={() => setItemQuantity(item.key, item.quantity - 1)}
                            aria-label={`Decrease quantity for ${t(product.name, locale)}`}
                            className="w-7 h-7 rounded-full inline-flex items-center justify-center text-[#0C141C] hover:bg-[#F3EFE6]"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="min-w-[24px] text-center text-xs font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => setItemQuantity(item.key, item.quantity + 1)}
                            aria-label={`Increase quantity for ${t(product.name, locale)}`}
                            className="w-7 h-7 rounded-full inline-flex items-center justify-center text-[#0C141C] hover:bg-[#F3EFE6]"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <span className="text-sm font-semibold text-[#0C141C] tabular-nums">
                          {formatCurrency(item.unitPriceEgp * item.quantity, locale)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="px-6 py-5 bg-white border-t border-[#0C141C]/[0.08] space-y-4">
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[#565F67]">{ui.cart.subtotal}</span>
                <span className="font-semibold text-[#0C141C] tabular-nums">
                  {formatCurrency(cartSubtotalEgp, locale)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#565F67]">{ui.cart.shipping}</span>
                <span className="text-xs text-[#6E767E]">{ui.cart.shippingCalc}</span>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => navigate({ name: 'checkout' })}
                className="w-full h-12 rounded-full bg-[#0C141C] text-white text-sm font-medium hover:bg-[#16222E] transition-colors"
              >
                {ui.cart.checkoutCta}
              </button>
              <button
                type="button"
                onClick={() => navigate({ name: 'cart' })}
                className="w-full h-10 rounded-full text-sm font-medium text-[#0C141C] hover:bg-[#F3EFE6] transition-colors"
              >
                {ui.cart.viewBag}
              </button>
            </div>
            <p className="text-[11px] text-center text-[#6E767E]">{ui.cart.codHint}</p>
          </div>
        )}
      </div>
    </div>
  );
}
