import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import fr from './locales/fr.json';
import zh from './locales/zh.json';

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
      fr: { translation: fr },
      zh: { translation: zh },
    },
    lng: getPersistedLanguage(),
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
