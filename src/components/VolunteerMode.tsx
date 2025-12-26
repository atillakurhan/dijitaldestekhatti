import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Request, Volunteer, Announcement } from '../types';
import DashboardHome from './DashboardHome';
import RequestsList from './RequestsList';
import CreateRequestForm from './CreateRequestForm';
import VolunteerProfile from './VolunteerProfile';
import FeedbacksList from './FeedbacksList';
import { User, LogOut, Plus, Settings, Moon, Sun, MessageSquare, Shield } from 'lucide-react';
import { clearAuth, saveAuth } from '../utils/auth';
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
  const navigate = useNavigate();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const { theme, toggleTheme } = useTheme();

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
      alert('Talep oluşturulurken bir hata oluştu.');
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
        return 'Sahada';
      case 'busy':
        return 'Meşgul';
      default:
        return 'Çevrimdışı';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
      {/* Top Navigation */}
      <nav className="bg-white dark:bg-gray-800 shadow-md p-4 transition-colors">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <h1 className="text-xl md:text-2xl font-bold text-blue-600 dark:text-blue-400">Gönüllü Paneli</h1>
            {currentVolunteer && (
              <button
                onClick={() => setShowProfile(true)}
                className="flex items-center gap-2 px-3 py-1 bg-blue-50 dark:bg-blue-900/30 hover:bg-blue-100 dark:hover:bg-blue-900/50 rounded-lg transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-2">
                  <User size={18} className="text-blue-600 dark:text-blue-400" />
                  <span className="text-sm md:text-base text-blue-700 dark:text-blue-300 font-semibold">{currentVolunteer.name}</span>
                  {currentVolunteer.availabilityStatus && (
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold text-white ${getAvailabilityStatusColor(currentVolunteer.availabilityStatus)}`}>
                      {getAvailabilityStatusText(currentVolunteer.availabilityStatus)}
                    </span>
                  )}
                </div>
                <Settings size={16} className="text-blue-600 dark:text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            )}
          </div>
          <div className="flex gap-2 md:gap-4">
            <button 
              onClick={toggleTheme}
              className="px-3 md:px-4 py-2 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 text-sm md:text-base transition-colors flex items-center gap-2"
              title={theme === 'dark' ? 'Açık Moda Geç' : 'Karanlık Moda Geç'}
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button 
              onClick={() => setCurrentView('home')}
              className={`px-3 md:px-4 py-2 rounded-lg text-sm md:text-base transition-colors ${
                currentView === 'home' 
                  ? 'bg-blue-500 text-white' 
                  : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              Ana Sayfa
            </button>
            <button 
              onClick={() => setCurrentView('requests')}
              className={`px-3 md:px-4 py-2 rounded-lg text-sm md:text-base transition-colors ${
                currentView === 'requests' 
                  ? 'bg-blue-500 text-white' 
                  : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              Talepler
            </button>
            <button 
              onClick={() => setCurrentView('feedbacks')}
              className={`px-3 md:px-4 py-2 rounded-lg text-sm md:text-base transition-colors flex items-center gap-2 ${
                currentView === 'feedbacks' 
                  ? 'bg-blue-500 text-white' 
                  : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              <MessageSquare size={18} />
              Geri Bildirimler
            </button>
            {currentVolunteer?.isAdmin && (
              <button 
                onClick={() => setCurrentView('admin')}
                className={`px-3 md:px-4 py-2 rounded-lg text-sm md:text-base transition-colors flex items-center gap-2 ${
                  currentView === 'admin' 
                    ? 'bg-purple-500 text-white' 
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                <Shield size={18} />
                Admin
              </button>
            )}
            <button 
              onClick={() => setShowCreateForm(true)}
              className="px-3 md:px-4 py-2 rounded-lg bg-green-500 text-white hover:bg-green-600 text-sm md:text-base transition-colors flex items-center gap-2"
            >
              <Plus size={18} />
              Yeni Talep
            </button>
            <button 
              onClick={handleLogout}
              className="px-3 md:px-4 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600 text-sm md:text-base transition-colors flex items-center gap-2"
            >
              <LogOut size={18} />
              Çıkış Yap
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

