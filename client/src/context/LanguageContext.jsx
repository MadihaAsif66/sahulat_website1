import { createContext, useContext, useState } from 'react';
import { TRANSLATIONS } from '../utils/i18n';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => localStorage.getItem('sahulat_lang') || 'en');

  const toggleLanguage = (nextLang) => {
    const target = nextLang || (language === 'en' ? 'ur' : 'en');
    setLanguage(target);
    localStorage.setItem('sahulat_lang', target);
  };

  const t = TRANSLATIONS[language] || TRANSLATIONS.en;

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, t }}>
      <div dir={t.dir} className={language === 'ur' ? 'font-urdu' : 'font-sans'}>
        {children}
      </div>
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used inside LanguageProvider');
  }
  return ctx;
}
