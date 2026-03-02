import { Wrench, Brain, Phone, Calendar, CheckCircle, Heart, Moon, Sun } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../contexts/ThemeContext';

interface ServiceDetailScreenProps {
  service: string;
  onBack: () => void;
  onCall: () => void;
}

const ServiceDetailScreen = ({ service, onBack, onCall }: ServiceDetailScreenProps) => {
  const { t } = useTranslation();
  const { theme, toggleTheme } = useTheme();

  type ServiceKey = 'technical' | 'psychosocial' | 'volunteer' | 'appointment' | 'health';
  const serviceKey = service as ServiceKey;

  const serviceIcons = {
    technical: <Wrench size={80} />,
    psychosocial: <Brain size={80} />,
    volunteer: <Phone size={80} />,
    appointment: <Calendar size={80} />,
    health: <Heart size={80} />
  };
  const serviceColors: Record<ServiceKey, string> = {
    technical: 'purple',
    psychosocial: 'pink',
    volunteer: 'green',
    appointment: 'orange',
    health: 'blue'
  };

  const title = t(`serviceDetail.${serviceKey}.title`);
  const description = t(`serviceDetail.${serviceKey}.description`);
  const features = t(`serviceDetail.${serviceKey}.features`, { returnObjects: true }) as string[];

  const bgColor = serviceColors[serviceKey] === 'purple' ? 'bg-purple-500' :
                  serviceColors[serviceKey] === 'pink' ? 'bg-pink-500' :
                  serviceColors[serviceKey] === 'orange' ? 'bg-orange-500' :
                  serviceColors[serviceKey] === 'blue' ? 'bg-blue-500' : 'bg-green-500';

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white dark:from-gray-900 dark:to-gray-800 p-4 md:p-8 transition-colors">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-8 md:p-12 transition-colors">
          <div className="flex justify-between items-center mb-6">
            <button 
              onClick={onBack}
              className="text-2xl text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100 font-semibold transition-colors"
            >
              ← {t('serviceDetail.back')}
            </button>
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

      <div className={`${bgColor} text-white rounded-2xl p-8 md:p-12 text-center mb-8`}>
        <div className="flex justify-center mb-4">{serviceIcons[serviceKey]}</div>
        <h2 className="text-4xl md:text-5xl font-bold mb-4">{title}</h2>
        <p className="text-xl md:text-2xl opacity-90">{description}</p>
      </div>

      <div className="mb-8">
        <h3 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-6 transition-colors">{t('serviceDetail.howCanWeHelp')}</h3>
        <div className="space-y-4">
          {(Array.isArray(features) ? features : []).map((feature: string, index: number) => (
            <div key={index} className="flex items-start gap-4 bg-gray-50 dark:bg-gray-700/50 p-4 md:p-6 rounded-xl transition-colors">
              <CheckCircle size={32} className="text-green-500 dark:text-green-400 flex-shrink-0 mt-1 transition-colors" />
              <span className="text-xl md:text-2xl text-gray-700 dark:text-gray-300 transition-colors">{feature}</span>
            </div>
          ))}
        </div>
      </div>

      <button 
        onClick={onCall}
        className={`w-full ${bgColor} hover:opacity-90 text-white rounded-2xl p-8 md:p-12 shadow-xl transition-all transform hover:scale-105 flex items-center justify-center gap-6 text-3xl md:text-4xl font-bold`}
      >
        <Phone size={60} />
        {t('serviceDetail.callNow')}
      </button>
        </div>
      </div>
    </div>
  );
};

export default ServiceDetailScreen;

