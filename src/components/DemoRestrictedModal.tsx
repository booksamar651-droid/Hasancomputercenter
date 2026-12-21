import React from 'react';
import { KeyRound, Lock, MessageCircle, X } from 'lucide-react';
import { SiteData } from '../types/site';
import { buildWhatsAppUrl } from '../utils/siteStorage';
import { useLanguage } from '../i18n/LanguageContext';
import { interpolate } from '../i18n/translations';

interface DemoRestrictedModalProps {
  isOpen: boolean;
  actionLabel: string | null;
  siteData: SiteData;
  onClose: () => void;
  onEnterAccessCode: () => void;
}

export const DemoRestrictedModal: React.FC<DemoRestrictedModalProps> = ({
  isOpen,
  actionLabel,
  siteData,
  onClose,
  onEnterAccessCode,
}) => {
  const { t, lang } = useLanguage();
  if (!isOpen) return null;

  const buyMsg =
    lang === 'bn'
      ? `আসসালামু আলাইকুম ${siteData.profile.directorName}, আমি ${siteData.profile.centerName}-এর ক্যালেন্ডার ডেমো দেখেছি। এখন ফুল এক্সপোর্ট ও ওয়াটারমার্ক ছাড়া ব্যবহারের জন্য Access Code কিনতে চাই।`
      : lang === 'ur'
        ? `السلام علیکم ${siteData.profile.directorName}، میں نے ${siteData.profile.centerName} کا کیلنڈر ڈیمو دیکھا ہے۔ اب فل ایکسپورٹ اور بغیر واٹر مارک استعمال کے لیے Access Code خریدنا چاہتا ہوں۔`
        : lang === 'ar'
          ? `السلام عليكم ${siteData.profile.directorName}، لقد جربت النسخة التجريبية لتقويم ${siteData.profile.centerName}. أرغب الآن في شراء رمز وصول للتصدير الكامل بدون علامة مائية.`
          : `Assalamu Alaikum ${siteData.profile.directorName}, I tried the ${siteData.profile.centerName} Calendar demo and would like to purchase an Access Code for full export without watermarks.`;

  const whatsappUrl = buildWhatsAppUrl(
    siteData.profile.whatsappCountryCode,
    siteData.profile.phone,
    buyMsg
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-restricted-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 flex items-center justify-center text-amber-700 dark:text-amber-400 shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="demo-restricted-title"
                className="text-base font-bold text-slate-900 dark:text-slate-100"
              >
                {t.demo.modalTitle}
              </h2>
              {actionLabel && (
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                  {t.demo.blockedPrefix} {actionLabel}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="h-8 w-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-sm sm:text-[15px] text-slate-800 dark:text-slate-200 leading-relaxed font-semibold">
            {t.demo.modalMain}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            {t.demo.modalDetail}
          </p>

          <div className="space-y-2.5 pt-1">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-11 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{interpolate(t.demo.buyBtn, { phone: siteData.profile.phone })}</span>
            </a>

            <button
              type="button"
              onClick={() => {
                onClose();
                onEnterAccessCode();
              }}
              className="w-full h-11 px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <KeyRound className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              <span>{t.common.enterAccessCode}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-full h-9 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
            >
              {t.demo.continueDemo}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
