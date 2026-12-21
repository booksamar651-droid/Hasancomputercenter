import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  APP_LANGUAGE_STORAGE_KEY,
  AppLanguage,
  TRANSLATIONS,
  TranslationPack,
  getLanguageDir,
  getLanguageFontClass,
  isAppLanguage,
} from './translations';

interface LanguageContextValue {
  lang: AppLanguage;
  dir: 'ltr' | 'rtl';
  isRtl: boolean;
  fontClass: string;
  t: TranslationPack;
  setLang: (next: AppLanguage) => void;
}

export function loadSavedAppLanguage(): AppLanguage {
  try {
    const raw = localStorage.getItem(APP_LANGUAGE_STORAGE_KEY);
    if (isAppLanguage(raw)) return raw;
  } catch {
    // Ignore storage read errors
  }
  return 'en';
}

const defaultCtx: LanguageContextValue = {
  lang: 'en',
  dir: 'ltr',
  isRtl: false,
  fontClass: '',
  t: TRANSLATIONS.en,
  setLang: () => {},
};

const LanguageContext = createContext<LanguageContextValue>(defaultCtx);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<AppLanguage>(() => loadSavedAppLanguage());

  const setLang = (next: AppLanguage) => {
    setLangState(next);
    try {
      localStorage.setItem(APP_LANGUAGE_STORAGE_KEY, next);
    } catch {
      // Ignore storage write errors
    }
  };

  useEffect(() => {
    const dir = getLanguageDir(lang);
    const root = document.documentElement;
    root.dir = dir;
    root.lang = lang;
    root.setAttribute('data-lang', lang);
  }, [lang]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === APP_LANGUAGE_STORAGE_KEY && isAppLanguage(e.newValue)) {
        setLangState(e.newValue);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const value = useMemo<LanguageContextValue>(() => {
    const dir = getLanguageDir(lang);
    return {
      lang,
      dir,
      isRtl: dir === 'rtl',
      fontClass: getLanguageFontClass(lang),
      t: TRANSLATIONS[lang],
      setLang,
    };
  }, [lang]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
