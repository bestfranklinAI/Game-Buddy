import ur from './locales/ur.json';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import fr from './locales/fr.json';
import zh from './locales/zh.json';
import zhCN from './locales/zh-CN.json';
import hi from './locales/hi.json';

// Read persisted language from localStorage
function getPersistedLanguage(): string {
  try {
    const stored = localStorage.getItem('sen-apple-catcher-storage');
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed?.state?.language || 'en';
    }
  } catch {
    // Ignore parsing errors
  }
  return 'en';
}

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      ur: { translation: ur },
      fr: { translation: fr },
      zh: { translation: zh },
      'zh-CN': { translation: zhCN },
      hi: { translation: hi },
    },
    lng: getPersistedLanguage(),
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
