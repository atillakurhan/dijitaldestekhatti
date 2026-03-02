import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Request, Volunteer, Announcement } from '../types';
import DashboardHome from './DashboardHome';
import RequestsList from './RequestsList';
import CreateRequestForm from './CreateRequestForm';
import VolunteerProfile from './VolunteerProfile';
import FeedbacksList from './FeedbacksList';
import LanguageSwitcher from './LanguageSwitcher';
import { User, LogOut, Plus, Settings, Moon, Sun, MessageSquare, Shield } from 'lucide-react';
import { clearAuth, saveAuth } from '../utils/auth';
import { getAnnouncements } from '../utils/announcements';
import { useTheme } from '../contexts/ThemeContext';
import AdminPanel from './AdminPanel';

interface VolunteerModeProps {
  isAuthenticated: boolean;
  currentView: string;
  setCurrentView: (view: string) => void;
  setUserMode: (mode: string) => void;
  setIsAuthenticated: (value: boolean) => void;
  volunteers: Volunteer[];
  setVolunteers: React.Dispatch<React.SetStateAction<Volunteer[]>>;
  requests: Request[];
  setRequests: React.Dispatch<React.SetStateAction<Request[]>>;
  currentVolunteer: Volunteer | null;
  setCurrentVolunteer: (volunteer: Volunteer | null) => void;
  announcements: Announcement[];
  setAnnouncements: React.Dispatch<React.SetStateAction<Announcement[]>>;
}

const VolunteerMode = ({
  isAuthenticated,
  currentView,
  setCurrentView,
  setUserMode,
  setIsAuthenticated,
  volunteers,
  setVolunteers,
  requests,
  setRequests,
  currentVolunteer,
  setCurrentVolunteer,
  announcements,
  setAnnouncements
}: VolunteerModeProps) => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const { theme, toggleTheme } = useTheme();

  // Dil değiştiğinde duyuruları seçilen dilde yeniden yükle
  useEffect(() => {
    const lang = (i18n.language === 'en' ? 'en' : 'tr') as 'tr' | 'en';
    getAnnouncements(lang).then(setAnnouncements).catch(() => {});
  }, [i18n.language]);

  if (!isAuthenticated) {
    // Eğer authenticated değilse login sayfasına yönlendir
    navigate('/volunteer/login');
    return null;
  }

  const handleLogout = async () => {
    await clearAuth();
    setCurrentVolunteer(null);
    setIsAuthenticated(false);
    setUserMode('senior');
    navigate('/volunteer/login');
  };

  const handleAddRequest = async (requestData: Omit<Request, 'id' | 'time' | 'status'>) => {
    try {
      const { createRequest } = await import('../utils/requests');
      const newRequest = await createRequest(requestData, volunteers);
      setRequests([newRequest, ...requests]);
    } catch (error) {
      alert(t('volunteer.requestCreateError'));
    }
  };

  const handleProfileUpdate = async (updatedVolunteer: Volunteer) => {
    setCurrentVolunteer(updatedVolunteer);
    setVolunteers(prev => prev.map(v => v.id === updatedVolunteer.id ? updatedVolunteer : v));
    // Cookie backend tarafından yönetiliyor, sadece cache'i güncelle
    await saveAuth(updatedVolunteer);
  };

  const getAvailabilityStatusColor = (status?: string) => {
    switch (status) {
      case 'available':
        return 'bg-green-500';
      case 'busy':
        return 'bg-orange-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getAvailabilityStatusText = (status?: string) => {
    switch (status) {
      case 'available':
        return t('volunteer.statusAvailable');
      case 'busy':
        return t('volunteer.statusBusy');
      default:
        return t('volunteer.statusOffline');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
      {/* Top Navigation - iki satır: üst başlık + ayarlar, alt menü butonları */}
      <nav className="bg-white dark:bg-gray-800 shadow-md transition-colors">
        <div className="max-w-7xl mx-auto px-3 py-3 sm:px-4 sm:py-3">
          {/* Üst satır: Panel başlığı + Profil | Dil + Tema + Çıkış */}
          <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 mb-3">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <h1 className="text-lg sm:text-xl font-bold text-blue-600 dark:text-blue-400 truncate shrink-0">
                {t('volunteer.panel')}
              </h1>
              {currentVolunteer && (
                <button
                  onClick={() => setShowProfile(true)}
                  className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1.5 bg-blue-50 dark:bg-blue-900/30 hover:bg-blue-100 dark:hover:bg-blue-900/50 rounded-lg transition-colors cursor-pointer group shrink-0 min-w-0 max-w-[180px] sm:max-w-none"
                  title={t('volunteer.profile')}
                >
                  <User size={16} className="text-blue-600 dark:text-blue-400 flex-shrink-0" />
                  <span className="text-xs sm:text-sm text-blue-700 dark:text-blue-300 font-semibold truncate">
                    {currentVolunteer.name}
                  </span>
                  {currentVolunteer.availabilityStatus && (
                    <span className={`hidden sm:inline-flex px-1.5 py-0.5 rounded-full text-[10px] sm:text-xs font-semibold text-white flex-shrink-0 ${getAvailabilityStatusColor(currentVolunteer.availabilityStatus)}`}>
                      {getAvailabilityStatusText(currentVolunteer.availabilityStatus)}
                    </span>
                  )}
                  <Settings size={14} className="text-blue-600 dark:text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                </button>
              )}
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <LanguageSwitcher isAuthenticated={true} className="!p-0.5" />
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                title={theme === 'dark' ? t('common.switchToLight') : t('common.switchToDark')}
              >
                {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-lg bg-red-500 text-white hover:bg-red-600 text-xs sm:text-sm font-medium transition-colors"
              >
                <LogOut size={16} />
                <span className="hidden sm:inline">{t('volunteer.logout')}</span>
              </button>
            </div>
          </div>

          {/* Alt satır: Sayfa sekmeleri + Yeni Talep */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <button
              onClick={() => setCurrentView('home')}
              className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                currentView === 'home'
                  ? 'bg-blue-500 text-white'
                  : 'text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              {t('volunteer.homePage')}
            </button>
            <button
              onClick={() => setCurrentView('requests')}
              className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                currentView === 'requests'
                  ? 'bg-blue-500 text-white'
                  : 'text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              {t('volunteer.requests')}
            </button>
            <button
              onClick={() => setCurrentView('feedbacks')}
              className={`flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                currentView === 'feedbacks'
                  ? 'bg-blue-500 text-white'
                  : 'text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              <MessageSquare size={14} />
              {t('volunteer.feedbacks')}
            </button>
            {currentVolunteer?.isAdmin && (
              <button
                onClick={() => setCurrentView('admin')}
                className={`flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                  currentView === 'admin'
                    ? 'bg-purple-500 text-white'
                    : 'text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                <Shield size={14} />
                {t('volunteer.admin')}
              </button>
            )}
            <div className="flex-1 min-w-[80px] sm:min-w-[100px]" />
            <button
              onClick={() => setShowCreateForm(true)}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-green-500 text-white hover:bg-green-600 text-xs sm:text-sm font-medium transition-colors"
            >
              <Plus size={16} />
              {t('volunteer.newRequest')}
            </button>
          </div>
        </div>
      </nav>

      {/* Dashboard Content */}
      <div className="max-w-7xl mx-auto p-4 md:p-6 dark:text-gray-100 w-full">
        {currentView === 'home' && (
          <DashboardHome 
            requests={requests}
            volunteers={volunteers}
            currentVolunteerId={currentVolunteer?.id}
            announcements={announcements}
            setAnnouncements={setAnnouncements}
            currentVolunteer={currentVolunteer}
          />
        )}
        {currentView === 'requests' && (
          <RequestsList 
            requests={requests} 
            setRequests={setRequests} 
            currentVolunteerId={currentVolunteer?.id}
          />
        )}
        {currentView === 'feedbacks' && (
          <FeedbacksList isAdmin={true} />
        )}
        {currentView === 'admin' && currentVolunteer?.isAdmin && (
          <div className="w-full block relative z-0">
            <AdminPanel />
          </div>
        )}
        {currentView === 'admin' && !currentVolunteer?.isAdmin && (
          <div className="bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg">
            Admin yetkisi gerekli. Bu sayfayı görüntülemek için admin yetkisine sahip olmalısınız.
          </div>
        )}
      </div>

      {/* Yeni Talep Formu */}
      {showCreateForm && (
        <CreateRequestForm
          onClose={() => setShowCreateForm(false)}
          onAddRequest={handleAddRequest}
          existingRequests={requests}
        />
      )}

      {/* Profil Yönetimi */}
      {showProfile && currentVolunteer && (
        <VolunteerProfile
          volunteer={currentVolunteer}
          onUpdate={handleProfileUpdate}
          onClose={() => setShowProfile(false)}
        />
      )}
    </div>
  );
};

export default VolunteerMode;

