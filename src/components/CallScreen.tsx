import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Phone, Video, MessageCircle, User, Moon, Sun } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

interface CallScreenProps {
  onEndCall: () => void;
}

const volunteers = [
  'Mehmet Demir',
  'Ayşe Kaya',
  'Fatma Yılmaz',
  'Ali Öz',
  'Zeynep Şahin',
  'Ayşe Karakuş',
  'Can Yıldız',
  'Selin Aydın',
  'Burak Kılıç',
  'Deniz Özdemir',
  'Emre Doğan',
  'Gizem Yücel',
  'Hakan Aslan',
  'İpek Çakır',
  'Atilla Kurhan'
];

const CallScreen = ({ onEndCall }: CallScreenProps) => {
  const { t } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const [selectedVolunteer, setSelectedVolunteer] = useState<string>('');
  const [callTime, setCallTime] = useState(0);

  useEffect(() => {
    // Rastgele gönüllü seç
    const randomVolunteer = volunteers[Math.floor(Math.random() * volunteers.length)];
    setSelectedVolunteer(randomVolunteer);

    // Zamanlayıcı başlat
    const interval = setInterval(() => {
      setCallTime(prev => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white dark:from-gray-900 dark:to-gray-800 p-4 md:p-8 transition-colors">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-end mb-4">
          <button 
            onClick={toggleTheme}
            className="px-4 py-2 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors flex items-center gap-2 shadow-md"
            title={theme === 'dark' ? t('common.switchToLight') : t('common.switchToDark')}
          >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            <span className="text-sm md:text-base font-semibold">
              {theme === 'dark' ? t('common.lightMode') : t('common.darkMode')}
            </span>
          </button>
        </div>
        <div className="bg-gradient-to-b from-gray-900 to-gray-800 dark:from-gray-800 dark:to-gray-900 rounded-3xl p-8 md:p-12 text-white text-center shadow-2xl transition-colors">
          <div className="mb-8">
            <div className="w-32 h-32 md:w-48 md:h-48 bg-blue-500 rounded-full mx-auto mb-6 flex items-center justify-center">
              <User size={80} className="md:w-24 md:h-24" />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-2">{selectedVolunteer || t('call.connecting')}</h2>
            <p className="text-xl md:text-2xl text-gray-300">{t('call.callStarted')}</p>
            <p className="text-lg md:text-xl text-gray-400 mt-2">{formatTime(callTime)}</p>
          </div>

        <div className="flex gap-4 md:gap-6 justify-center mt-12">
          <button className="bg-gray-700 hover:bg-gray-600 p-6 md:p-8 rounded-full transition-colors">
            <Video size={40} className="md:w-12 md:h-12" />
          </button>
          <button 
            onClick={onEndCall}
            className="bg-red-500 hover:bg-red-600 p-6 md:p-8 rounded-full transition-colors"
          >
            <Phone size={40} className="md:w-12 md:h-12" />
          </button>
          <button className="bg-gray-700 hover:bg-gray-600 p-6 md:p-8 rounded-full transition-colors">
            <MessageCircle size={40} className="md:w-12 md:h-12" />
          </button>
        </div>
      </div>
    </div>
  </div>
  );
};

export default CallScreen;

