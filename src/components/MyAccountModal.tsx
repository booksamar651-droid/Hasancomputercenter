import React, { useState } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  FileDown,
  KeyRound,
  Lock,
  LogOut,
  MessageCircle,
  Unlock,
  UserCheck,
  X,
} from 'lucide-react';
import { RegisteredUserAccount, SiteData } from '../types/site';
import {
  buildWhatsAppUrl,
  isCalendarAccessCodeValid,
} from '../utils/siteStorage';
import { verifyAccessCodeInCloud } from '../utils/cloudSync';
import { formatAccountDate } from '../utils/userAuth';
import { useLanguage } from '../i18n/LanguageContext';
import { interpolate } from '../i18n/translations';

interface MyAccountModalProps {
  isOpen: boolean;
  user: RegisteredUserAccount | null;
  siteData: SiteData;
  activeAccessCode: string;
  isCalendarUnlocked: boolean;
  isPaidDesignsUnlocked: boolean;
  onClose: () => void;
  onApplyAccessCode: (code: string) => void;
  onLogout: () => void;
}

export const MyAccountModal: React.FC<MyAccountModalProps> = ({
  isOpen,
  user,
  siteData,
  activeAccessCode,
  isCalendarUnlocked,
  isPaidDesignsUnlocked,
  onClose,
  onApplyAccessCode,
  onLogout,
}) => {
  const { t, lang } = useLanguage();
  const ua = t.userAuth;
  const [codeInput, setCodeInput] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  if (!isOpen || !user) return null;

  const hasValidCode = isCalendarAccessCodeValid(activeAccessCode, siteData);

  const requestMsg =
    lang === 'bn'
      ? `আসসালামু আলাইকুম ${siteData.profile.directorName}, আমি ${siteData.profile.centerName}-এ অ্যাকাউন্ট খুলেছি (নাম: ${user.fullName}, যোগাযোগ: ${user.contact})। অনুগ্রহ করে আমার Calendar ও Paid Designs (CDR) অ্যাক্সেস চালু (ON) করুন অথবা Access Code দিন।`
      : lang === 'ur'
        ? `السلام علیکم ${siteData.profile.directorName}، میں نے ${siteData.profile.centerName} پر اکاؤنٹ بنایا ہے (نام: ${user.fullName}، رابطہ: ${user.contact})۔ براہ کرم میرے کیلنڈر اور پیڈ ڈیزائنز (CDR) کی رسائی آن کر دیں یا Access Code دیں۔`
        : lang === 'ar'
          ? `السلام عليكم ${siteData.profile.directorName}، لقد أنشأت حساباً في ${siteData.profile.centerName} (الاسم: ${user.fullName}، التواصل: ${user.contact}). يرجى تفعيل الوصول إلى التقويم والتصاميم المدفوعة (CDR) أو تزويدي برمز الوصول.`
          : `Assalamu Alaikum ${siteData.profile.directorName}, I registered on ${siteData.profile.centerName} (Name: ${user.fullName}, Contact: ${user.contact}). Please approve my Calendar & Paid Designs (CDR) access or share an Access Code.`;

  const whatsappUrl = buildWhatsAppUrl(
    siteData.profile.whatsappCountryCode,
    siteData.profile.phone,
    requestMsg
  );

  const handleSubmitCode = async (e: React.FormEvent) => {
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
        onApplyAccessCode(cleaned);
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
      onApplyAccessCode(cleaned);
    } finally {
      setChecking(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="my-account-modal-title"
    >
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <UserCheck className="w-4 h-4" />
            </div>
            <h2
              id="my-account-modal-title"
              className="text-base font-bold text-slate-900 dark:text-slate-100 truncate"
            >
              {ua.accountTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-5 max-h-[82vh] overflow-y-auto">
          {/* Profile Summary */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-base font-bold text-slate-900 dark:text-slate-100 truncate">
                {user.fullName}
              </div>
              <div
                dir="ltr"
                className="text-xs font-mono-tabular text-slate-600 dark:text-slate-400 truncate mt-0.5"
              >
                {user.contact}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                {ua.memberSince}: {formatAccountDate(user.createdAt, lang)}
              </div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-xs font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/60 cursor-pointer shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{ua.logoutBtn}</span>
            </button>
          </div>

          {/* Access Status Indicators */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {ua.accessStatusTitle}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div
                className={`p-3.5 rounded-xl border flex items-center gap-3 ${
                  isCalendarUnlocked
                    ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/35'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950'
                }`}
              >
                <CalendarDays
                  className={`w-5 h-5 shrink-0 ${
                    isCalendarUnlocked
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-slate-400'
                  }`}
                />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                    {ua.calendarAccessLabel}
                  </div>
                  <div
                    className={`mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold ${
                      isCalendarUnlocked
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {isCalendarUnlocked ? (
                      <CheckCircle2 className="w-3 h-3" />
                    ) : (
                      <Lock className="w-3 h-3" />
                    )}
                    <span>
                      {isCalendarUnlocked ? ua.statusApproved : ua.statusLocked}
                    </span>
                  </div>
                </div>
              </div>

              <div
                className={`p-3.5 rounded-xl border flex items-center gap-3 ${
                  isPaidDesignsUnlocked
                    ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/35'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950'
                }`}
              >
                <FileDown
                  className={`w-5 h-5 shrink-0 ${
                    isPaidDesignsUnlocked
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-slate-400'
                  }`}
                />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                    {ua.paidDesignsAccessLabel}
                  </div>
                  <div
                    className={`mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold ${
                      isPaidDesignsUnlocked
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {isPaidDesignsUnlocked ? (
                      <CheckCircle2 className="w-3 h-3" />
                    ) : (
                      <Lock className="w-3 h-3" />
                    )}
                    <span>
                      {isPaidDesignsUnlocked ? ua.statusApproved : ua.statusLocked}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {hasValidCode && activeAccessCode && (
              <div className="px-3 py-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-800 dark:text-emerald-300 font-mono-tabular">
                {interpolate(ua.activeCodeBadge, { code: activeAccessCode })}
              </div>
            )}
          </div>

          {/* Enter Access Code Box */}
          <form onSubmit={handleSubmitCode} className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
            <label
              htmlFor="account-access-code"
              className="block text-xs font-bold text-slate-700 dark:text-slate-300"
            >
              {ua.accessCodeLabel}
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <KeyRound className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="account-access-code"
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
                <span>{checking ? '...' : ua.applyCodeBtn}</span>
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

          {/* Request Access on WhatsApp */}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full h-11 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors text-center"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span>
              {interpolate(ua.requestWhatsAppBtn, { phone: siteData.profile.phone })}
            </span>
          </a>
        </div>
      </div>
    </div>
  );
};
