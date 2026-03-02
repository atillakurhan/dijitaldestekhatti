import { useTranslation } from 'react-i18next';
import { volunteersApi } from '../utils/api';

const STORAGE_KEY = 'preferredLanguage';

interface LanguageSwitcherProps {
  /** Giriş yapmış kullanıcı varsa dil tercihini backend'e de kaydet */
  isAuthenticated?: boolean;
  className?: string;
}

const LanguageSwitcher = ({ isAuthenticated, className = '' }: LanguageSwitcherProps) => {
  const { i18n, t } = useTranslation();

  const handleChangeLanguage = async (lang: 'tr' | 'en') => {
    if (i18n.language === lang) return;
    i18n.changeLanguage(lang);
    localStorage.setItem(STORAGE_KEY, lang);
    if (isAuthenticated) {
      try {
        await volunteersApi.updatePreferredLanguage(lang);
      } catch {
        // Offline veya hata: dil zaten localStorage'da
      }
    }
  };

  return (
    <div className={`flex items-center gap-1 rounded-lg bg-gray-200 dark:bg-gray-700 p-1 ${className}`}>
      <button
        type="button"
        onClick={() => handleChangeLanguage('tr')}
        className={`px-3 py-1.5 rounded-md text-sm font-semibold transition-colors ${
          i18n.language === 'tr'
            ? 'bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow'
            : 'text-gray-600 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
        }`}
        title={t('common.turkish')}
      >
        TR
      </button>
      <button
        type="button"
        onClick={() => handleChangeLanguage('en')}
        className={`px-3 py-1.5 rounded-md text-sm font-semibold transition-colors ${
          i18n.language === 'en'
            ? 'bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow'
            : 'text-gray-600 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
        }`}
        title={t('common.english')}
      >
        EN
      </button>
    </div>
  );
};

export default LanguageSwitcher;
