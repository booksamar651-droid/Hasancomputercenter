import React, { useState } from 'react';
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Eye,
  Home,
  KeyRound,
  Lock,
  MessageCircle,
  ShieldCheck,
  Unlock,
} from 'lucide-react';
import { CalendarLicenseKey, SiteData } from '../types/site';
import { buildWhatsAppUrl, getBannersConfig, isCalendarAccessCodeValid } from '../utils/siteStorage';
import { verifyAccessCodeInCloud } from '../utils/cloudSync';
import { useLanguage } from '../i18n/LanguageContext';
import { interpolate } from '../i18n/translations';
import { LanguageSwitcher } from './LanguageSwitcher';

interface CalendarAccessGateProps {
  siteData: SiteData;
  suspendedKey?: CalendarLicenseKey | null;
  fullSiteLock?: boolean;
  onUnlock: (code: string) => void;
  onClearSuspended?: () => void;
  onStartDemo?: () => void;
  onResetHome?: () => void;
  onOpenAuth?: () => void;
}

export const CalendarAccessGate: React.FC<CalendarAccessGateProps> = ({
  siteData,
  suspendedKey = null,
  fullSiteLock = false,
  onUnlock,
  onClearSuspended,
  onStartDemo,
  onResetHome,
  onOpenAuth,
}) => {
  const { t, lang } = useLanguage();
  const gateBanner = getBannersConfig(siteData).pageBanners.accessGate;
  const [inputCode, setInputCode] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  const suspendedMessage = suspendedKey
    ? lang === 'bn'
      ? `আসসালামু আলাইকুম ${siteData.profile.directorName}, আমার ক্যালেন্ডার Access Code (${suspendedKey.code}${suspendedKey.buyerName ? ` - ${suspendedKey.buyerName}` : ''}) সাময়িকভাবে বন্ধ (Suspended) দেখাচ্ছে। অনুগ্রহ করে এটি পুনরায় চালু করে দিন।`
      : lang === 'ur'
        ? `السلام علیکم ${siteData.profile.directorName}، میرا کیلنڈر Access Code (${suspendedKey.code}${suspendedKey.buyerName ? ` - ${suspendedKey.buyerName}` : ''}) عارضی طور پر معطل دکھا رہا ہے۔ براہ کرم اسے دوبارہ فعال کر دیں۔`
        : lang === 'ar'
          ? `السلام عليكم ${siteData.profile.directorName}، يظهر رمز الوصول الخاص بالتقويم (${suspendedKey.code}${suspendedKey.buyerName ? ` - ${suspendedKey.buyerName}` : ''}) معطلاً مؤقتاً. يرجى إعادة تفعيله.`
          : `Assalamu Alaikum ${siteData.profile.directorName}, my Calendar Access Code (${suspendedKey.code}${suspendedKey.buyerName ? ` - ${suspendedKey.buyerName}` : ''}) is showing as suspended. Please reactivate it.`
    : lang === 'bn'
      ? `আসসালামু আলাইকুম ${siteData.profile.directorName}, আমি ${siteData.profile.centerName}-এর ক্যালেন্ডার টুলটি ব্যবহার করার জন্য Access Code / License Key কিনতে চাই। অনুগ্রহ করে বিস্তারিত জানান।`
      : lang === 'ur'
        ? `السلام علیکم ${siteData.profile.directorName}، میں ${siteData.profile.centerName} کے کیلنڈر ٹول کے لیے Access Code / License Key خریدنا چاہتا ہوں۔ براہ کرم تفصیلات بتائیں۔`
        : lang === 'ar'
          ? `السلام عليكم ${siteData.profile.directorName}، أرغب في شراء رمز وصول / مفتاح ترخيص لأداة التقويم من ${siteData.profile.centerName}. يرجى تزويدي بالتفاصيل.`
          : `Assalamu Alaikum ${siteData.profile.directorName}, I would like to purchase an Access Code / License Key for the ${siteData.profile.centerName} Calendar tool. Please share the details.`;

  const whatsappUrl = buildWhatsAppUrl(
    siteData.profile.whatsappCountryCode,
    siteData.profile.phone,
    suspendedMessage
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (checking) return;
    const cleaned = inputCode.trim().toUpperCase();
    if (!cleaned) {
      setErrorMsg(t.accessGate.errEmpty);
      return;
    }

    setChecking(true);
    setErrorMsg(null);
    try {
      // 1. Check live Firestore cloud first (works across ALL mobile phones & browsers)
      const cloudStatus = await verifyAccessCodeInCloud(cleaned);
      if (cloudStatus === 'valid_master' || cloudStatus === 'valid_license') {
        onUnlock(cleaned);
        return;
      }
      if (cloudStatus === 'suspended') {
        setErrorMsg(interpolate(t.accessGate.errSuspended, { phone: siteData.profile.phone }));
        return;
      }

      // 2. Fallback to local browser check (if Owner hasn't synced yet or device is offline)
      const disabledKey = siteData.calendarAccess.licenseKeys.find(
        (k) => k.code.trim().toUpperCase() === cleaned && !k.active
      );
      if (disabledKey) {
        setErrorMsg(interpolate(t.accessGate.errSuspended, { phone: siteData.profile.phone }));
        return;
      }

      if (!isCalendarAccessCodeValid(cleaned, siteData)) {
        setErrorMsg(t.accessGate.errInvalid);
        return;
      }

      onUnlock(cleaned);
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-4 sm:py-8">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm grid grid-cols-1 md:grid-cols-12">
        {/* Left: Editorial Overview */}
        <div className="relative overflow-hidden md:col-span-5 bg-slate-900 text-white p-6 sm:p-8 flex flex-col justify-between gap-6 border-b md:border-b-0 md:border-e border-slate-800">
          {gateBanner.enabled && gateBanner.imageUrl && (
            <>
              <img
                src={gateBanner.imageUrl}
                alt={gateBanner.heading.trim() || siteData.profile.centerName}
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  backgroundColor: `rgba(15, 23, 42, ${Math.min(85, gateBanner.overlayOpacity) / 100})`,
                }}
              />
            </>
          )}
          <div className="relative z-10 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-700/30 border border-emerald-500/40 text-emerald-200 text-xs font-semibold backdrop-blur-xs">
              <CalendarDays className="w-4 h-4 shrink-0" />
              <span>{t.accessGate.proStudio}</span>
            </div>

            <div>
              <h1 className="text-xl sm:text-2xl font-bold leading-snug">
                {gateBanner.heading.trim() || siteData.profile.centerName}
              </h1>
              <p className="mt-1.5 text-xs sm:text-sm text-slate-200 leading-relaxed">
                {gateBanner.subtitle.trim() || t.accessGate.leftSubtitle}
              </p>
            </div>

            <ul className="space-y-2.5 pt-2">
              {t.accessGate.features.map((feat) => (
                <li
                  key={feat}
                  className="flex items-start gap-2.5 text-xs sm:text-[13px] text-slate-100 leading-snug"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative z-10 pt-4 border-t border-white/15 text-xs text-slate-300 space-y-1">
            <div className="font-semibold text-white">{siteData.profile.directorName}</div>
            <div>{siteData.profile.directorTitle}</div>
            <div className="font-mono-tabular text-emerald-300" dir="ltr">
              {t.common.mob} / {t.common.whatsapp}: {siteData.profile.phone}
            </div>
          </div>
        </div>

        {/* Right: Access Code Unlock Gate */}
        <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center gap-5">
          {/* Language Switcher on Lock Screen */}
          <div className="flex justify-start sm:justify-end">
            <LanguageSwitcher variant="buttons" />
          </div>

          <div className="space-y-2.5">
            {suspendedKey ? (
              <>
                <div className="w-12 h-12 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 flex items-center justify-center text-rose-600 dark:text-rose-400">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-rose-700 dark:text-rose-400">
                  {t.accessGate.suspendedTitle}
                </h2>
                <div
                  role="alert"
                  className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 space-y-2"
                >
                  <p className="text-sm sm:text-[15px] font-semibold text-rose-900 dark:text-rose-200 leading-relaxed">
                    {interpolate(t.accessGate.suspendedAlert, { phone: siteData.profile.phone })}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-rose-700 dark:text-rose-300">
                    <span className="font-mono-tabular font-bold" dir="ltr">
                      Code: {suspendedKey.code}
                      {suspendedKey.buyerName ? ` · ${suspendedKey.buyerName}` : ''}
                    </span>
                    {onClearSuspended && (
                      <button
                        type="button"
                        onClick={onClearSuspended}
                        className="underline font-semibold hover:text-rose-900 dark:hover:text-rose-100 cursor-pointer"
                      >
                        {t.accessGate.useAnotherCode}
                      </button>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-700 dark:text-emerald-400">
                  <Lock className="w-6 h-6" />
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-50">
                  {fullSiteLock
                    ? interpolate(t.accessGate.privateTitle, { center: siteData.profile.centerName })
                    : t.accessGate.calendarLockedTitle}
                </h2>
                <p className="text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed">
                  {fullSiteLock
                    ? interpolate(t.accessGate.privateDesc, { center: siteData.profile.centerName })
                    : t.accessGate.calendarLockedDesc}
                </p>
              </>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <label
              htmlFor="calendar-access-code-input"
              className="block text-xs font-bold text-slate-700 dark:text-slate-300 tracking-wide"
            >
              {t.accessGate.inputLabel}
            </label>

            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="calendar-access-code-input"
                type="text"
                dir="ltr"
                autoComplete="off"
                value={inputCode}
                onChange={(e) => {
                  setInputCode(e.target.value.toUpperCase());
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="HCC-2026-XXXX"
                className="w-full h-12 ps-10 pe-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-mono-tabular text-sm sm:text-base font-bold uppercase tracking-wider focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600"
              />
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="px-3.5 py-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-medium text-rose-700 dark:text-rose-300"
              >
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={checking}
              className="w-full h-12 px-5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Unlock className="w-4 h-4" />
              <span>{checking ? '...' : t.accessGate.unlockBtn}</span>
            </button>
          </form>

          <div className="relative flex items-center py-0.5">
            <div className="grow border-t border-slate-200 dark:border-slate-800" />
            <span className="shrink-0 mx-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              {t.common.or}
            </span>
            <div className="grow border-t border-slate-200 dark:border-slate-800" />
          </div>

          <div className="space-y-2.5">
            <div
              className={`grid grid-cols-1 gap-2.5 ${
                siteData.calendarAccess.demoModeEnabled && onStartDemo ? 'sm:grid-cols-2' : ''
              }`}
            >
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-12 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors text-center"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400 dark:text-emerald-700 shrink-0" />
                <span>{interpolate(t.accessGate.buyOnWhatsApp, { phone: siteData.profile.phone })}</span>
              </a>

              {siteData.calendarAccess.demoModeEnabled && onStartDemo && (
                <button
                  type="button"
                  onClick={onStartDemo}
                  className="w-full h-12 px-4 rounded-xl border-2 border-amber-400 dark:border-amber-600 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/40 dark:hover:bg-amber-950/70 text-amber-900 dark:text-amber-200 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Eye className="w-4 h-4 shrink-0" />
                  <span>{t.accessGate.tryFreeDemo}</span>
                </button>
              )}
            </div>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
              <span>{t.accessGate.savedNote}</span>
            </div>

            {onOpenAuth && (
              <div className="text-center">
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                >
                  {t.userAuth.loginPromptLink}
                </button>
              </div>
            )}

            {onResetHome && (
              <div className="pt-1 flex justify-center">
                <button
                  type="button"
                  onClick={() => {
                    setInputCode('');
                    setErrorMsg(null);
                    onResetHome();
                  }}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <Home className="w-3.5 h-3.5" />
                  <span>{t.common.goHomeReset}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
