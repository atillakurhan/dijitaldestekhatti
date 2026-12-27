import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Phone, AlertCircle, Heart, Calendar, Wrench, Brain, MessageSquare, Moon, Sun } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AnnouncementView from './AnnouncementView';
import FeedbackForm from './FeedbackForm';
import LanguageSwitcher from './LanguageSwitcher';
import { useTheme } from '../contexts/ThemeContext';
import VoiceAssistant from './VoiceAssistant';

const services = [
  { key: 'technical', label: 'home.technicalSupport', desc: 'home.technicalSupportDesc', icon: Wrench, color: 'bg-purple-700 hover:bg-purple-800' },
  { key: 'psychosocial', label: 'home.psychosocialSupport', desc: 'home.psychosocialSupportDesc', icon: Brain, color: 'bg-pink-700 hover:bg-pink-800' },
  { key: 'health', label: 'home.healthSupport', desc: 'home.healthSupportDesc', icon: Heart, color: 'bg-blue-700 hover:bg-blue-800' },
  { key: 'appointment', label: 'home.appointmentHelp', desc: 'home.appointmentHelpDesc', icon: Calendar, color: 'bg-orange-700 hover:bg-orange-800' },
  { key: 'volunteer', label: 'home.callVolunteer', desc: 'home.callVolunteerDesc', icon: Phone, color: 'bg-green-700 hover:bg-green-800' },
];

interface SeniorModeProps {
  setUserMode: (mode: string) => void;
  setIsAuthenticated: (value: boolean) => void;
}

const SeniorMode = ({ 
  setUserMode,
  setIsAuthenticated
}: SeniorModeProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const { theme, toggleTheme } = useTheme();
  
  return (
  <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white dark:from-gray-900 dark:to-gray-800 p-4 md:p-8 transition-colors">
    <div className="max-w-4xl mx-auto">
      {/* Üst çubuk */}
      <div className="flex items-center justify-between gap-2 mb-5">
        <h1 className="whitespace-nowrap text-xl md:text-4xl font-bold text-blue-700 dark:text-blue-400">{t('common.appName')}</h1>
        <div className="flex items-center gap-2">
          <LanguageSwitcher isAuthenticated={false} />
          <button
            onClick={toggleTheme}
            className="rounded-lg bg-gray-200 dark:bg-gray-700 p-2.5 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
            aria-label={theme === 'dark' ? t('common.switchToLight') : t('common.switchToDark')}
          >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </div>

      <p className="mb-5 text-2xl md:text-3xl leading-snug text-gray-800 dark:text-gray-200">{t('common.hello')}</p>

      <button
        onClick={() => navigate('/call')}
        className="mb-4 flex w-full items-center gap-4 rounded-3xl bg-red-600 p-5 md:p-8 text-left text-white shadow-lg transition-colors hover:bg-red-700"
      >
        <AlertCircle className="h-12 w-12 md:h-16 md:w-16 flex-shrink-0" />
        <span>
          <span className="block text-2xl md:text-4xl font-bold">{t('home.emergency')}</span>
          <span className="block text-lg md:text-xl">{t('home.emergencyDesc')}</span>
        </span>
      </button>

      <div className="grid grid-cols-2 gap-3 md:gap-6">
        {services.map(({ key, label, desc, icon: Icon, color }) => (
          <button
            key={key}
            onClick={() => navigate(`/service/${key}`)}
            className={`flex min-h-[9.5rem] flex-col items-start justify-between gap-3 rounded-3xl p-4 md:p-8 text-left text-white shadow-lg transition-colors last:odd:col-span-2 ${color}`}
          >
            <Icon className="h-11 w-11 md:h-16 md:w-16" />
            <span>
              <span className="block text-xl md:text-3xl font-bold leading-tight">{t(label)}</span>
              <span className="mt-1 block text-base md:text-xl leading-snug">{t(desc)}</span>
            </span>
          </button>
        ))}
      </div>

      <div className="mt-5"><AnnouncementView /></div>

      {/* Geri Bildirim Butonu */}
      <div className="mt-6 text-center">
        <button 
          onClick={() => setShowFeedbackForm(true)}
          className="w-full md:w-auto bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-100 border border-gray-300 dark:border-gray-600 rounded-2xl px-8 py-4 transition-colors flex items-center justify-center gap-3 mx-auto"
        >
          <MessageSquare size={24} />
          <span className="text-xl md:text-2xl font-bold">{t('home.sendFeedback')}</span>
        </button>
      </div>

      {/* Mode Switcher */}
      <div className="mt-6 pb-24 text-center">
        <button 
          onClick={() => {
            setUserMode('volunteer');
            setIsAuthenticated(false);
          }}
          className="text-xl md:text-2xl text-blue-600 dark:text-blue-400 underline hover:text-blue-800 dark:hover:text-blue-300 transition-colors"
        >
          {t('home.volunteerLogin')}
        </button>
      </div>

      {/* Geri Bildirim Formu */}
      {showFeedbackForm && (
        <FeedbackForm
          onClose={() => setShowFeedbackForm(false)}
          onSuccess={() => {
            alert(t('home.feedbackSuccess'));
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

