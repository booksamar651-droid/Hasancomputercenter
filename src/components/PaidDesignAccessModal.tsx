import React, { useState } from 'react';
import {
  Check,
  KeyRound,
  Lock,
  MessageCircle,
  ShoppingBag,
  Unlock,
  X,
} from 'lucide-react';
import { DesignItem, SiteData } from '../types/site';
import {
  buildWhatsAppUrl,
  hasCdrFormat,
  isCalendarAccessCodeValid,
} from '../utils/siteStorage';
import { verifyAccessCodeInCloud } from '../utils/cloudSync';
import { useLanguage } from '../i18n/LanguageContext';
import { interpolate } from '../i18n/translations';

interface PaidDesignAccessModalProps {
  design: DesignItem | null;
  siteData: SiteData;
  onClose: () => void;
  onUnlockWithCode: (code: string, design: DesignItem) => void;
  onAddToCart: (design: DesignItem) => void;
  onOpenAuth?: () => void;
}

export const PaidDesignAccessModal: React.FC<PaidDesignAccessModalProps> = ({
  design,
  siteData,
  onClose,
  onUnlockWithCode,
  onAddToCart,
  onOpenAuth,
}) => {
  const { t, lang } = useLanguage();
  const pg = t.paidDesignGate;
  const [codeInput, setCodeInput] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  if (!design) return null;

  const buyMsg =
    lang === 'bn'
      ? `আসসালামু আলাইকুম ${siteData.profile.directorName}, আমি ${siteData.profile.centerName}-এর "${design.titleBn || design.titleEn}" ডিজাইনটি (দাম: ₹${design.price}, ফরম্যাট: ${design.formats.join(', ')}) কিনতে চাই।`
      : lang === 'ur'
        ? `السلام علیکم ${siteData.profile.directorName}، میں ${siteData.profile.centerName} کا ڈیزائن "${design.titleEn}" (قیمت: ₹${design.price}، فارمیٹس: ${design.formats.join(', ')}) خریدنا چاہتا ہوں۔`
        : lang === 'ar'
          ? `السلام عليكم ${siteData.profile.directorName}، أرغب في شراء تصميم "${design.titleEn}" من ${siteData.profile.centerName} (السعر: ₹${design.price}، الصيغ: ${design.formats.join(', ')}).`
          : `Assalamu Alaikum ${siteData.profile.directorName}, I want to buy the "${design.titleEn}" design from ${siteData.profile.centerName} (Price: ₹${design.price}, Formats: ${design.formats.join(', ')}).`;

  const whatsappUrl = buildWhatsAppUrl(
    siteData.profile.whatsappCountryCode,
    siteData.profile.phone,
    buyMsg
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (checking) return;
    const cleaned = codeInput.trim().toUpperCase();
    if (!cleaned) {
      setErrorMsg(t.accessGate.errEmpty);
      return;
    }

    setChecking(true);
    setErrorMsg(null);
    try {
      const cloudStatus = await verifyAccessCodeInCloud(cleaned);
      if (cloudStatus === 'valid_master' || cloudStatus === 'valid_license') {
        setCodeInput('');
        onUnlockWithCode(cleaned, design);
        return;
      }
      if (cloudStatus === 'suspended') {
        setErrorMsg(
          interpolate(t.accessGate.errSuspended, { phone: siteData.profile.phone })
        );
        return;
      }

      const disabledKey = siteData.calendarAccess.licenseKeys.find(
        (k) => k.code.trim().toUpperCase() === cleaned && !k.active
      );
      if (disabledKey) {
        setErrorMsg(
          interpolate(t.accessGate.errSuspended, { phone: siteData.profile.phone })
        );
        return;
      }

      if (!isCalendarAccessCodeValid(cleaned, siteData)) {
        setErrorMsg(t.accessGate.errInvalid);
        return;
      }

      setCodeInput('');
      onUnlockWithCode(cleaned, design);
    } finally {
      setChecking(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="paid-design-modal-title"
    >
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4" />
            </div>
            <h2
              id="paid-design-modal-title"
              className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 truncate"
            >
              {pg.modalTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              onClose();
            }}
            aria-label={t.common.close}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-5">
          {/* Selected Design Summary */}
          <div className="flex items-center gap-3.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <img
              src={design.imageUrl}
              alt={design.titleEn}
              className="w-20 h-16 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                {lang === 'bn' ? design.titleBn : design.titleEn}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                <span className="font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                  ₹{design.price}
                </span>
                <span className="text-slate-400">·</span>
                <span className="font-mono-tabular text-slate-600 dark:text-slate-400">
                  {design.formats.join(' / ')}
                </span>
                {hasCdrFormat(design) && (
                  <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                    <Check className="w-3 h-3" />
                    CDR
                  </span>
                )}
              </div>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {pg.modalDesc}
          </p>

          {/* Option 1: Buy on WhatsApp / Add to Cart */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-bold transition-colors text-center"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>{pg.buyOnWhatsAppBtn}</span>
            </a>
            <button
              type="button"
              onClick={() => {
                onAddToCart(design);
                onClose();
              }}
              className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
              <span>{pg.addToCartBtn}</span>
            </button>
          </div>

          <div className="relative flex items-center">
            <div className="grow border-t border-slate-200 dark:border-slate-800" />
            <span className="shrink-0 mx-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              {t.common.or}
            </span>
            <div className="grow border-t border-slate-200 dark:border-slate-800" />
          </div>

          {/* Option 2: Unlock with Active Access Code */}
          <form onSubmit={handleSubmit} className="space-y-3">
            <label
              htmlFor="paid-design-access-code"
              className="block text-xs font-bold text-slate-700 dark:text-slate-300"
            >
              {pg.codeInputLabel}
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <KeyRound className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="paid-design-access-code"
                  type="text"
                  dir="ltr"
                  autoComplete="off"
                  value={codeInput}
                  onChange={(e) => {
                    setCodeInput(e.target.value.toUpperCase());
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder="HCC-2026-XXXX"
                  className="w-full h-11 ps-9 pe-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono-tabular text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
              <button
                type="submit"
                disabled={checking}
                className="inline-flex items-center justify-center gap-1.5 h-11 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900 text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer"
              >
                <Unlock className="w-4 h-4" />
                <span>{checking ? '...' : pg.unlockBtn}</span>
              </button>
            </div>
            {errorMsg && (
              <div
                role="alert"
                className="px-3 py-2 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-medium text-rose-700 dark:text-rose-300"
              >
                {errorMsg}
              </div>
            )}
          </form>

          {onOpenAuth && (
            <div className="pt-1 text-center">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAuth();
                }}
                className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
              >
                {t.userAuth.loginPromptLink}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
