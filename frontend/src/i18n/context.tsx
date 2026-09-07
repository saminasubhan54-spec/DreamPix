import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { appStorage } from '../utils/storage';
import { en } from './translations/en';
import { ur } from './translations/ur';
import { hi } from './translations/hi';
import { ar } from './translations/ar';
import { id } from './translations/id';
import { bn } from './translations/bn';

export type Language = 'en' | 'ur' | 'hi' | 'ar' | 'id' | 'bn';

export const LANGUAGES: { code: Language; name: string; nativeName: string; dir: 'ltr' | 'rtl' }[] = [
  { code: 'en', name: 'English', nativeName: 'English', dir: 'ltr' },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', dir: 'rtl' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', dir: 'ltr' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', dir: 'rtl' },
  { code: 'id', name: 'Indonesian', nativeName: 'Bahasa Indonesia', dir: 'ltr' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', dir: 'ltr' },
];

export type TranslationKeys = Record<string, any>;

const translations: Record<Language, TranslationKeys> = { en, ur, hi, ar, id, bn };

interface I18nContextType {
  language: Language;
  setLanguage: (lang: Language) => Promise<void>;
  t: (key: string, params?: Record<string, string | number>) => string;
  dir: 'ltr' | 'rtl';
  isRtl: boolean;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

function getNestedValue(obj: Record<string, any>, path: string): string | undefined {
  const parts = path.split('.');
  let current: any = obj;
  for (const part of parts) {
    if (current == null || typeof current !== 'object') return undefined;
    current = current[part];
  }
  return typeof current === 'string' ? current : undefined;
}

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const stored = localStorage.getItem('prompteo_lang') || localStorage.getItem('prompteo_language') || localStorage.getItem('promptdeck_language');
      if (stored) {
        const clean = stored.replace(/^"|"$/g, '').trim();
        if (clean && (clean in translations)) return clean as Language;
      }
    } catch {
      // fallback
    }
    return 'en';
  });

  useEffect(() => {
    appStorage.getLanguage().then((lang) => {
      if (lang && (lang in translations)) {
        setLanguageState(lang as Language);
      }
    });
  }, []);

  useEffect(() => {
    const dir = LANGUAGES.find((l) => l.code === language)?.dir || 'ltr';
    document.documentElement.setAttribute('dir', dir);
    document.documentElement.setAttribute('lang', language);
  }, [language]);

  const setLanguage = useCallback(async (lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem('prompteo_lang', lang);
      localStorage.setItem('prompteo_language', lang);
    } catch {
      // fallback
    }
    await appStorage.setLanguage(lang);
    const dir = LANGUAGES.find((l) => l.code === lang)?.dir || 'ltr';
    document.documentElement.setAttribute('dir', dir);
    document.documentElement.setAttribute('lang', lang);
  }, []);

  const t = useCallback(
    (key: string, params?: Record<string, string | number>): string => {
      const value = getNestedValue(translations[language], key) || getNestedValue(en, key) || key;
      if (!params) return value;
      return Object.entries(params).reduce(
        (result, [k, v]) => result.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v)),
        value
      );
    },
    [language]
  );

  const dir = LANGUAGES.find((l) => l.code === language)?.dir || 'ltr';

  return (
    <I18nContext.Provider value={{ language, setLanguage, t, dir, isRtl: dir === 'rtl' }}>
      {children}
    </I18nContext.Provider>
  );
};

export const useTranslation = (): I18nContextType => {
  const context = useContext(I18nContext);
  if (!context) throw new Error('useTranslation must be used within an I18nProvider');
  return context;
};
