import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, KeyRound, ShieldCheck, Unlock } from 'lucide-react';
import { SiteData } from '../types/site';
import { isOwnerMasterCode } from '../utils/siteStorage';
import {
  isFirebaseAdminUser,
  signInWithGooglePopup,
  signOutFirebase,
  verifyMasterCodeInCloud,
} from '../utils/cloudSync';
import { ADMIN_OWNER_EMAIL } from '../lib/firebase';
import { useLanguage } from '../i18n/LanguageContext';
import { interpolate } from '../i18n/translations';

interface OwnerLoginGateProps {
  siteData: SiteData;
  onSuccess: (code: string) => void;
  onBack: () => void;
}

export const OwnerLoginGate: React.FC<OwnerLoginGateProps> = ({
  siteData,
  onSuccess,
  onBack,
}) => {
  const { t, lang } = useLanguage();
  const [inputCode, setInputCode] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (checking) return;
    const cleaned = inputCode.trim().toUpperCase();
    if (!cleaned) {
      setErrorMsg(t.ownerLogin.errEmpty);
      return;
    }

    setChecking(true);
    setErrorMsg(null);
    try {
      const cloudMatch = await verifyMasterCodeInCloud(cleaned);
      if (cloudMatch || isOwnerMasterCode(cleaned, siteData)) {
        onSuccess(cleaned);
        return;
      }
      setErrorMsg(t.ownerLogin.errInvalid);
    } finally {
      setChecking(false);
    }
  };

  const handleOwnerGoogleSignIn = async () => {
    if (checking) return;
    setChecking(true);
    setErrorMsg(null);
    try {
      const user = await signInWithGooglePopup();
      if (!isFirebaseAdminUser(user)) {
        await signOutFirebase();
        setErrorMsg(
          lang === 'bn'
            ? `শুধুমাত্র মালিকের Google অ্যাকাউন্ট (${ADMIN_OWNER_EMAIL}) দিয়ে এখানে ঢোকা যাবে।`
            : lang === 'ur'
              ? `صرف مالک کا Google اکاؤنٹ (${ADMIN_OWNER_EMAIL}) یہاں لاگ ان کر سکتا ہے۔`
              : lang === 'ar'
                ? `يُسمح فقط لحساب Google الخاص بالمالك (${ADMIN_OWNER_EMAIL}) بالدخول هنا.`
                : `Only the owner Google account (${ADMIN_OWNER_EMAIL}) is authorized here.`
        );
        return;
      }
      onSuccess(siteData.calendarAccess.masterOwnerCode);
    } catch {
      setErrorMsg(
        lang === 'bn'
          ? 'Google লগইন সম্পন্ন হয়নি। আবার চেষ্টা করুন।'
          : 'Google sign-in was cancelled or failed. Please try again.'
      );
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-8 sm:py-14">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
        <div className="bg-emerald-950 text-white px-6 py-5 border-b border-emerald-900 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-800/70 border border-emerald-600/50 flex items-center justify-center text-amber-300 shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold">
              {t.ownerLogin.title}
            </h1>
            <p className="text-xs text-emerald-200/90">
              {interpolate(t.ownerLogin.subtitle, { center: siteData.profile.centerName })}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {t.ownerLogin.desc}
          </p>

          <button
            type="button"
            disabled={checking}
            onClick={handleOwnerGoogleSignIn}
            className="w-full h-11 px-4 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:hover:bg-emerald-900/60 text-emerald-900 dark:text-emerald-200 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <span>
              {lang === 'bn'
                ? 'Owner Google Sign-In (Cloud Sync)'
                : lang === 'ur'
                  ? 'مالک گوگل سائن ان (کلاؤڈ سنک)'
                  : lang === 'ar'
                    ? 'دخول المالك عبر Google (المزامنة السحابية)'
                    : 'Owner Google Sign-In (Cloud Sync)'}
            </span>
          </button>

          <div className="relative flex items-center">
            <div className="grow border-t border-slate-200 dark:border-slate-800" />
            <span className="shrink-0 mx-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              {t.common.or}
            </span>
            <div className="grow border-t border-slate-200 dark:border-slate-800" />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="owner-master-code-input"
              className="block text-xs font-bold text-slate-700 dark:text-slate-300 tracking-wide"
            >
              {t.ownerLogin.codeLabel}
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="owner-master-code-input"
                type={showCode ? 'text' : 'password'}
                dir="ltr"
                autoComplete="off"
                autoFocus
                value={inputCode}
                onChange={(e) => {
                  setInputCode(e.target.value.toUpperCase());
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder={t.ownerLogin.codePlaceholder}
                className="w-full h-11 ps-10 pe-10 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-mono-tabular text-sm font-bold uppercase tracking-wider focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600"
              />
              <button
                type="button"
                onClick={() => setShowCode((v) => !v)}
                aria-label={showCode ? t.ownerPanel.hideCodes : t.ownerPanel.showCodes}
                className="absolute end-2.5 top-1/2 -translate-y-1/2 h-7 w-7 flex items-center justify-center rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                {showCode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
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
            className="w-full h-11 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Unlock className="w-4 h-4" />
            <span>{checking ? '...' : t.ownerLogin.openBtn}</span>
          </button>

          <button
            type="button"
            onClick={onBack}
            className="w-full h-9 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t.ownerLogin.backBtn}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
