import React, { useState } from 'react';
import { MessageCircle, ShoppingBag, Trash2, X } from 'lucide-react';
import { DesignItem, SiteData } from '../types/site';
import { buildWhatsAppUrl } from '../utils/siteStorage';
import { useLanguage } from '../i18n/LanguageContext';
import { interpolate } from '../i18n/translations';

interface CartDrawerProps {
  isOpen: boolean;
  items: DesignItem[];
  siteData: SiteData;
  vipPassActive: boolean;
  onClose: () => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
  onOrderComplete: (msg: string) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  items,
  siteData,
  vipPassActive,
  onClose,
  onRemoveItem,
  onClearCart,
  onOrderComplete,
}) => {
  const { t } = useLanguage();
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const effectivePrice = (item: DesignItem) => {
    if (item.pricingMode === 'free') return 0;
    if (
      vipPassActive &&
      (siteData.websitePackage.allDesignsFreeForBuyers ||
        item.includedInWebsitePass)
    ) {
      return 0;
    }
    return item.price;
  };

  const subtotal = items.reduce((sum, item) => sum + effectivePrice(item), 0);

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    if (!customerName.trim() || !customerPhone.trim()) {
      setError('Please enter your name and mobile number.');
      return;
    }
    setError(null);

    const itemLines = items
      .map((item, idx) => {
        const p = effectivePrice(item);
        return `${idx + 1}. ${item.titleEn} (${item.formats.join('/')}) — ${
          p === 0 ? 'FREE' : `₹${p}`
        }`;
      })
      .join('\n');

    const msg = [
      `Assalamu Alaikum ${siteData.profile.directorName},`,
      `I want to order the following design files from *${siteData.profile.centerName}*:`,
      '',
      itemLines,
      '',
      `Total Amount: ${subtotal === 0 ? 'FREE (VIP Pass)' : `₹${subtotal}`}`,
      `Customer Name: ${customerName.trim()}`,
      `Mobile/WhatsApp: ${customerPhone.trim()}`,
    ].join('\n');

    const url = buildWhatsAppUrl(
      siteData.profile.whatsappCountryCode,
      siteData.profile.phone,
      msg
    );
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    onClearCart();
    onClose();
    onOrderComplete('Order sent to WhatsApp! Mufti Abdulla Hasan will send your files shortly.');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Design Cart"
    >
      <div className="w-full max-w-md bg-white dark:bg-slate-900 h-full border-l border-slate-200 dark:border-slate-800 flex flex-col shadow-2xl">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {t.store.cartTitle} ({items.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {items.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {t.store.cartEmpty}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.store.cartEmptySub}
              </p>
            </div>
          ) : (
            items.map((item) => {
              const p = effectivePrice(item);
              return (
                <div
                  key={item.id}
                  className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-800"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.titleEn}
                    className="w-16 h-12 rounded-lg object-cover shrink-0 bg-slate-100 dark:bg-slate-950"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {item.titleEn}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {item.formats.join(' · ')}
                    </div>
                    <div className="mt-1 text-xs font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                      {p === 0 ? 'FREE' : `₹${p}`}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.id)}
                    aria-label={`Remove ${item.titleEn}`}
                    className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {items.length > 0 && (
          <form
            onSubmit={handleCheckout}
            className="p-5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 space-y-3"
          >
            {error && (
              <div className="p-2 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-xs text-rose-700 dark:text-rose-300">
                {error}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Your Name *"
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              />
              <input
                type="tel"
                dir="ltr"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Mobile Number *"
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono-tabular"
              />
            </div>

            <div className="flex items-center justify-between text-sm font-bold text-slate-900 dark:text-slate-100">
              <span>{t.store.totalPayable}</span>
              <span className="text-lg tabular-nums text-emerald-700 dark:text-emerald-400">
                {subtotal === 0 ? t.common.free : `₹${subtotal}`}
              </span>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{interpolate(t.store.orderViaWhatsApp, { phone: siteData.profile.phone })}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
