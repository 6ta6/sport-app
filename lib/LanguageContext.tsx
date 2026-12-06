'use client';

import { createContext, useContext, useEffect, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';
import { TRANSLATIONS } from './translations';
import type { Language } from './translations';

type LanguageContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: string) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);
const languageChanged = 'sport-app:language-changed';
let memoryLanguage: Language | undefined;

function subscribe(callback: () => void) {
  window.addEventListener(languageChanged, callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener(languageChanged, callback);
    window.removeEventListener('storage', callback);
  };
}

function getLanguage(): Language {
  if (memoryLanguage) return memoryLanguage;
  try {
    return localStorage.getItem('language') === 'en' ? 'en' : 'ru';
  } catch {
    return 'ru';
  }
}

function setLanguage(language: Language) {
  try {
    localStorage.setItem('language', language);
    memoryLanguage = undefined;
  } catch {
    memoryLanguage = language;
  }
  window.dispatchEvent(new Event(languageChanged));
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const language = useSyncExternalStore(subscribe, getLanguage, (): Language => 'ru');

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const t = (key: string) => TRANSLATIONS[language][key] ?? key;

  return <LanguageContext.Provider value={{ language, setLanguage, t }}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage requires a LanguageProvider');
  return context;
}
