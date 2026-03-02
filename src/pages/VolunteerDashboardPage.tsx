import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import i18n from '../i18n';
import { Request, Volunteer, Announcement } from '../types';
import VolunteerMode from '../components/VolunteerMode';
import { useNavigate } from 'react-router-dom';
import { getVolunteers, getAuth, saveAuth } from '../utils/auth';
import { getAnnouncements } from '../utils/announcements';
import { getRequests } from '../utils/requests';
import { ThemeProvider } from '../contexts/ThemeContext';

const VolunteerDashboardPage = () => {
  const { t } = useTranslation();
  const [isAuth, setIsAuth] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [currentView, setCurrentView] = useState('home');
  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
  const [currentVolunteer, setCurrentVolunteer] = useState<Volunteer | null>(null);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [requests, setRequests] = useState<Request[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    // Sayfa yüklendiğinde cookie'den kontrol et
    const loadData = async () => {
      try {
        // Önce auth kontrolü yap
        const auth = await getAuth();
        
        if (!auth) {
          // Giriş yapılmamışsa login sayfasına yönlendir
          setIsLoading(false);
          navigate('/volunteer/login');
          return;
        }
        
        // Auth başarılı, state'i güncelle ve dil tercihini uygula
        setIsAuth(true);
        setCurrentVolunteer(auth);
        const lang = (auth.preferredLanguage === 'en' ? 'en' : 'tr') as 'tr' | 'en';
        await i18n.changeLanguage(lang);
        
        // Verileri API'den yükle (duyurular seçilen dilde)
        try {
          const [volunteersData, announcementsData, requestsData] = await Promise.all([
            getVolunteers(),
            getAnnouncements(lang),
            getRequests()
          ]);
          setVolunteers(volunteersData);
          setAnnouncements(announcementsData);
          setRequests(requestsData);
          
          // API'den gelen güncel volunteer bilgisini kullan
          // Ancak auth'dan gelen isAdmin bilgisini koru (volunteers listesi sadece onaylanmışları içerir)
          const updatedVolunteer = volunteersData.find(v => v.id === auth.id);
          if (updatedVolunteer) {
            // isAdmin bilgisini auth'dan al (çünkü volunteers listesi admin bilgisini içermeyebilir)
            const finalVolunteer = {
              ...updatedVolunteer,
              isAdmin: auth.isAdmin || updatedVolunteer.isAdmin || 0,
              isApproved: auth.isApproved || updatedVolunteer.isApproved || 0
            };
            setCurrentVolunteer(finalVolunteer);
            await saveAuth(finalVolunteer);
          } else {
            // Eğer volunteers listesinde yoksa (admin olabilir), auth bilgisini kullan
            setCurrentVolunteer(auth);
          }
        } catch (dataError) {
          // Data yüklenemese bile auth başarılı, sayfayı göster
        }
      } catch (error) {
        setIsLoading(false);
        navigate('/volunteer/login');
        return;
      }
      setIsLoading(false);
    };
    
    loadData();
  }, [navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 dark:from-gray-800 dark:to-gray-900 flex items-center justify-center transition-colors">
        <div className="text-white dark:text-gray-100 text-center">
          <div className="text-2xl font-bold mb-2">{t('common.loading')}</div>
          <div className="text-lg">{t('volunteer.panel')}</div>
        </div>
      </div>
    );
  }

  if (!isAuth) {
    return null; // navigate zaten yönlendirecek
  }

  return (
    <ThemeProvider>
      <VolunteerMode
        isAuthenticated={isAuth}
        currentView={currentView}
        setCurrentView={setCurrentView}
        setUserMode={() => navigate('/')}
        setIsAuthenticated={(value) => {
          setIsAuth(value);
          if (!value) {
            navigate('/volunteer/login');
          }
        }}
        volunteers={volunteers}
        setVolunteers={setVolunteers}
        requests={requests}
        setRequests={setRequests}
        currentVolunteer={currentVolunteer}
        setCurrentVolunteer={setCurrentVolunteer}
        announcements={announcements}
        setAnnouncements={setAnnouncements}
      />
    </ThemeProvider>
  );
};

export default VolunteerDashboardPage;
