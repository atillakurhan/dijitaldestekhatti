import { useTranslation } from 'react-i18next';
import { Phone, User } from 'lucide-react';

interface CallScreenProps {
  onEndCall: () => void;
}

// Arama altyapısı henüz bağlı değil. Kullanıcı yardımın yolda olduğunu sanmasın diye
// bu açıkça yazılır ve acil durum için gerçek numara verilir.
const CallScreen = ({ onEndCall }: CallScreenProps) => {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white dark:from-gray-900 dark:to-gray-800 p-4 md:p-8 flex items-center justify-center transition-colors">
      <div className="w-full max-w-2xl rounded-3xl bg-white dark:bg-gray-800 p-8 md:p-12 text-center shadow-2xl transition-colors">
        <div className="mx-auto mb-6 flex h-28 w-28 items-center justify-center rounded-full bg-blue-500 text-white">
          <User size={64} />
        </div>
        <h1 className="mb-4 text-3xl md:text-4xl font-bold text-gray-800 dark:text-gray-100">{t('call.title')}</h1>
        <p className="mb-8 text-xl md:text-2xl text-gray-600 dark:text-gray-300">{t('call.notConnected')}</p>
        <a
          href="tel:112"
          className="mb-4 flex w-full items-center justify-center gap-4 rounded-2xl bg-red-600 p-6 text-2xl md:text-3xl font-bold text-white transition-colors hover:bg-red-700"
        >
          <Phone size={40} />
          {t('call.emergency')}
        </a>
        <button
          onClick={onEndCall}
          className="w-full rounded-2xl bg-gray-200 dark:bg-gray-700 p-5 text-xl md:text-2xl font-semibold text-gray-800 dark:text-gray-100 transition-colors hover:bg-gray-300 dark:hover:bg-gray-600"
        >
          {t('call.back')}
        </button>
      </div>
    </div>
  );
};

export default CallScreen;
