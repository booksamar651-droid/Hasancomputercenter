import React from 'react';
import { Globe } from 'lucide-react';
import { AppLanguage, LANGUAGE_OPTIONS } from '../i18n/translations';
import { useLanguage } from '../i18n/LanguageContext';

interface LanguageSwitcherProps {
  variant?: 'dropdown' | 'buttons';
  onChangeLanguage?: (next: AppLanguage) => void;
  className?: string;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  variant = 'dropdown',
  onChangeLanguage,
  className = '',
}) => {
  const { lang, setLang, t } = useLanguage();

  const handleSelect = (next: AppLanguage) => {
    setLang(next);
    onChangeLanguage?.(next);
  };

  if (variant === 'buttons') {
    return (
      <div
        role="group"
        aria-label={t.common.language}
        className={`inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 ${className}`}
      >
        <span className="inline-flex items-center px-1.5 text-slate-500 dark:text-slate-400">
          <Globe className="w-3.5 h-3.5" />
        </span>
        {LANGUAGE_OPTIONS.map((opt) => {
          const active = lang === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleSelect(opt.id)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                opt.id === 'ur'
                  ? 'font-urdu leading-normal'
                  : opt.id === 'ar'
                    ? 'font-arabic'
                    : opt.id === 'bn'
                      ? 'font-bengali'
                      : 'font-sans'
              } ${
                active
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-slate-700/70'
              }`}
            >
              {opt.nativeLabel}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className={`relative inline-flex items-center shrink-0 ${className}`}>
      <Globe className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 pointer-events-none absolute start-2.5 top-1/2 -translate-y-1/2" />
      <select
        aria-label={t.common.language}
        value={lang}
        onChange={(e) => handleSelect(e.target.value as AppLanguage)}
        className="h-9 ps-8 pe-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs sm:text-sm font-semibold cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-600 transition-colors"
      >
        {LANGUAGE_OPTIONS.map((opt) => (
          <option key={opt.id} value={opt.id}>
            {opt.nativeLabel} ({opt.shortLabel})
          </option>
        ))}
      </select>
    </div>
  );
};
