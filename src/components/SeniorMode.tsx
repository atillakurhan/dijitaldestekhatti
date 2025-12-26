import { useState } from 'react';
import { Phone, AlertCircle, Heart, Calendar, Wrench, Brain, MessageSquare, Moon, Sun } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AnnouncementView from './AnnouncementView';
import FeedbackForm from './FeedbackForm';
import { useTheme } from '../contexts/ThemeContext';
import VoiceAssistant from './VoiceAssistant';

interface SeniorModeProps {
  setUserMode: (mode: string) => void;
  setIsAuthenticated: (value: boolean) => void;
}

const SeniorMode = ({ 
  setUserMode,
  setIsAuthenticated
}: SeniorModeProps) => {
  const navigate = useNavigate();
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const { theme, toggleTheme } = useTheme();
  
  return (
  <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white dark:from-gray-900 dark:to-gray-800 p-4 md:p-8 transition-colors">
    <div className="max-w-4xl mx-auto">
      {/* Dark Mode Toggle Button */}
      <div className="flex justify-end mb-4">
        <button 
          onClick={toggleTheme}
          className="px-4 py-2 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors flex items-center gap-2 shadow-md"
          title={theme === 'dark' ? 'Açık Moda Geç' : 'Karanlık Moda Geç'}
        >
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          <span className="text-sm md:text-base font-semibold">
            {theme === 'dark' ? 'Açık Mod' : 'Karanlık Mod'}
          </span>
        </button>
      </div>

      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl md:text-5xl font-bold text-blue-600 dark:text-blue-400 mb-4 transition-colors">Dijital Destek Hattı</h1>
        <p className="text-2xl md:text-3xl text-gray-700 dark:text-gray-300 transition-colors">Merhaba! Size nasıl yardımcı olabiliriz?</p>
      </div>

      {/* Duyurular */}
      <AnnouncementView />

      {/* Main Buttons */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        <button 
          onClick={() => navigate('/service/technical')}
          className="bg-purple-500 dark:bg-purple-600 hover:bg-purple-600 dark:hover:bg-purple-700 text-white rounded-3xl p-8 md:p-12 shadow-2xl dark:shadow-purple-900/50 transition-all transform hover:scale-105 flex flex-col items-center justify-center gap-4"
        >
          <Wrench size={60} className="md:w-20 md:h-20" />
          <span className="text-3xl md:text-4xl font-bold text-center">Teknik Destek</span>
          <span className="text-lg md:text-xl opacity-90">Telefon, tablet, bilgisayar yardımı</span>
        </button>

        <button 
          onClick={() => navigate('/service/psychosocial')}
          className="bg-pink-500 dark:bg-pink-600 hover:bg-pink-600 dark:hover:bg-pink-700 text-white rounded-3xl p-8 md:p-12 shadow-2xl dark:shadow-pink-900/50 transition-all transform hover:scale-105 flex flex-col items-center justify-center gap-4"
        >
          <Brain size={60} className="md:w-20 md:h-20" />
          <span className="text-3xl md:text-4xl font-bold text-center">Psikososyal Destek</span>
          <span className="text-lg md:text-xl opacity-90">Sohbet, duygusal destek</span>
        </button>

        <button 
          onClick={() => navigate('/service/volunteer')}
          className="bg-green-500 dark:bg-green-600 hover:bg-green-600 dark:hover:bg-green-700 text-white rounded-3xl p-8 md:p-12 shadow-2xl dark:shadow-green-900/50 transition-all transform hover:scale-105 flex flex-col items-center justify-center gap-4"
        >
          <Phone size={60} className="md:w-20 md:h-20" />
          <span className="text-3xl md:text-4xl font-bold text-center">Gönüllü Çağır</span>
          <span className="text-lg md:text-xl opacity-90">Genel yardım ve rehberlik</span>
        </button>

        <button 
          onClick={() => navigate('/call')}
          className="bg-red-500 dark:bg-red-600 hover:bg-red-600 dark:hover:bg-red-700 text-white rounded-3xl p-8 md:p-12 shadow-2xl dark:shadow-red-900/50 transition-all transform hover:scale-105 flex flex-col items-center justify-center gap-4"
        >
          <AlertCircle size={60} className="md:w-20 md:h-20" />
          <span className="text-3xl md:text-4xl font-bold text-center">Acil Durum</span>
          <span className="text-lg md:text-xl opacity-90">112 ve sağlık desteği</span>
        </button>

        <button 
          onClick={() => navigate('/service/health')}
          className="bg-blue-500 dark:bg-blue-600 hover:bg-blue-600 dark:hover:bg-blue-700 text-white rounded-3xl p-8 md:p-12 shadow-2xl dark:shadow-blue-900/50 transition-all transform hover:scale-105 flex flex-col items-center justify-center gap-4"
        >
          <Heart size={60} className="md:w-20 md:h-20" />
          <span className="text-3xl md:text-4xl font-bold text-center">Sağlık Desteği</span>
          <span className="text-lg md:text-xl opacity-90">Tıbbi danışma ve bilgi</span>
        </button>

        <button 
          onClick={() => navigate('/service/appointment')}
          className="bg-orange-500 dark:bg-orange-600 hover:bg-orange-600 dark:hover:bg-orange-700 text-white rounded-3xl p-8 md:p-12 shadow-2xl dark:shadow-orange-900/50 transition-all transform hover:scale-105 flex flex-col items-center justify-center gap-4"
        >
          <Calendar size={60} className="md:w-20 md:h-20" />
          <span className="text-3xl md:text-4xl font-bold text-center">Randevu Yardımı</span>
          <span className="text-lg md:text-xl opacity-90">Doktor, banka, kurum randevuları</span>
        </button>
      </div>

      {/* Geri Bildirim Butonu */}
      <div className="mt-8 text-center">
        <button 
          onClick={() => setShowFeedbackForm(true)}
          className="bg-yellow-500 dark:bg-yellow-600 hover:bg-yellow-600 dark:hover:bg-yellow-700 text-white rounded-2xl px-8 py-4 shadow-lg dark:shadow-yellow-900/50 transition-all transform hover:scale-105 flex items-center justify-center gap-3 mx-auto"
        >
          <MessageSquare size={24} />
          <span className="text-xl md:text-2xl font-bold">Geri Bildirim Gönder</span>
        </button>
      </div>

      {/* Mode Switcher */}
      <div className="mt-12 text-center">
        <button 
          onClick={() => {
            setUserMode('volunteer');
            setIsAuthenticated(false);
          }}
          className="text-xl md:text-2xl text-blue-600 dark:text-blue-400 underline hover:text-blue-800 dark:hover:text-blue-300 transition-colors"
        >
          Gönüllü Paneline Geç
        </button>
      </div>

      {/* Geri Bildirim Formu */}
      {showFeedbackForm && (
        <FeedbackForm
          onClose={() => setShowFeedbackForm(false)}
          onSuccess={() => {
            alert('Geri bildiriminiz başarıyla gönderildi. Teşekkür ederiz!');
          }}
        />
      )}

      {/* Sesli Asistan */}
      <VoiceAssistant />
    </div>
  </div>
  );
};

export default SeniorMode;

