import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useCms } from '../context/CmsContext';
import { getVariantById } from '../data/products';
import { SHIPPING_CONFIG } from '../config/shipping';
import { formatCurrency, t } from '../utils/format';
import { SmartImage } from '../components/SmartImage';

export function CartPage() {
  const { locale, ui, cart, cartCount, cartSubtotalEgp, setItemQuantity, removeItem, navigate } =
    useApp();
  const { getProductById } = useCms();

  if (cart.length === 0) {
    return (
      <div className="max-w-[700px] mx-auto px-5 md:px-8 py-24 text-center animate-page-enter">
        <div className="w-16 h-16 rounded-full bg-[#F3EFE6] text-[#8C6A24] flex items-center justify-center mx-auto mb-5">
          <ShoppingBag className="w-7 h-7" strokeWidth={1.5} />
        </div>
        <h1 className="font-editorial text-4xl font-semibold text-[#0C141C]">
          {ui.cart.emptyTitle}
        </h1>
        <p className="text-[15px] text-[#565F67] mt-3">{ui.cart.emptyBody}</p>
        <button
          type="button"
          onClick={() => navigate({ name: 'shop', category: 'all' })}
          className="mt-8 h-12 px-8 rounded-full bg-[#0C141C] text-white text-sm font-medium hover:bg-[#16222E] transition-colors"
        >
          {ui.cart.browseShop}
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-[1160px] mx-auto px-5 md:px-8 pt-24 pb-20 md:pt-28 animate-page-enter">
      <div className="pb-8 border-b border-[#0C141C]/[0.08] flex items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-[clamp(2.2rem,4vw,3.4rem)] font-semibold text-[#0C141C] leading-tight">
            {ui.cart.title}
          </h1>
          <p className="text-sm text-[#565F67] mt-1 tabular-nums">
            {cartCount === 1 ? ui.cart.itemCountSingle : `${cartCount} ${ui.cart.itemCountPlural}`}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate({ name: 'shop', category: 'all' })}
          className="text-sm font-medium text-[#565F67] hover:text-[#0C141C]"
        >
          {ui.cart.continueShopping}
        </button>
      </div>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-8 divide-y divide-[#0C141C]/[0.08]">
          {cart.map((item) => {
            const product = getProductById(item.productId);
            if (!product) return null;
            const variant = getVariantById(product, item.variantId);
            return (
              <div key={item.key} className="py-6 first:pt-0 flex flex-col sm:flex-row gap-5">
                <button
                  type="button"
                  onClick={() =>
                    navigate(product.storyRoute ?? { name: 'product', slug: product.slug })
                  }
                  className="w-28 h-24 rounded-xl overflow-hidden shrink-0"
                >
                  <SmartImage
                    src={variant.image}
                    alt={t(product.name, locale)}
                    tintClass={variant.tintClass}
                    tone="dark"
                    className="w-full h-full"
                  />
                </button>
                <div className="flex-1 flex flex-col justify-between gap-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <button
                        type="button"
                        onClick={() =>
                          navigate(product.storyRoute ?? { name: 'product', slug: product.slug })
                        }
                        className="text-lg font-semibold text-[#0C141C] hover:text-[#8C6A24] transition-colors text-start"
                      >
                        {t(product.name, locale)}
                      </button>
                      <p className="text-xs text-[#565F67] mt-1">
                        {t(variant.colorName, locale)}
                        {item.ringSize ? ` · ${ui.cart.size} ${item.ringSize}` : ''}
                      </p>
                      <p className="text-xs text-[#6E767E] mt-1 tabular-nums">
                        {formatCurrency(item.unitPriceEgp, locale)}
                      </p>
                    </div>
                    <span className="text-base font-semibold text-[#0C141C] tabular-nums">
                      {formatCurrency(item.unitPriceEgp * item.quantity, locale)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="inline-flex items-center rounded-full bg-white border border-[#0C141C]/[0.1] h-9 px-1">
                      <button
                        type="button"
                        onClick={() => setItemQuantity(item.key, item.quantity - 1)}
                        aria-label={`Decrease quantity for ${t(product.name, locale)}`}
                        className="w-7 h-7 rounded-full inline-flex items-center justify-center text-[#0C141C] hover:bg-[#F3EFE6]"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="min-w-[28px] text-center text-xs font-semibold tabular-nums">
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

                    <button
                      type="button"
                      onClick={() => removeItem(item.key)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E767E] hover:text-[#9E2A2B] transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{ui.cart.remove}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <aside className="lg:col-span-4 rounded-[24px] bg-white border border-[#0C141C]/[0.07] p-7 space-y-5 lg:sticky lg:top-24">
          <h2 className="text-lg font-semibold text-[#0C141C]">{ui.checkout.summaryTitle}</h2>
          <div className="space-y-3 text-sm pb-5 border-b border-[#0C141C]/[0.08]">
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

          <p className="text-xs text-[#6E767E] leading-relaxed">
            {t(SHIPPING_CONFIG.ratesNotice, locale)}
          </p>

          <button
            type="button"
            onClick={() => navigate({ name: 'checkout' })}
            className="w-full h-12 rounded-full bg-[#0C141C] text-white text-sm font-medium hover:bg-[#16222E] transition-colors"
          >
            {ui.cart.checkoutCta}
          </button>
        </aside>
      </div>
    </div>
  );
}
