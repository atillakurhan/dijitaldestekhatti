import { useState, useEffect } from 'react';
import React from 'react';
import { Volunteer } from '../types';
import AuthScreen from '../components/AuthScreen';
import { useNavigate } from 'react-router-dom';
import { getVolunteers, isAuthenticated as checkAuth } from '../utils/auth';

const VolunteerLoginPage = () => {
  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    // Eğer zaten giriş yapılmışsa dashboard'a yönlendir
    const checkAuthStatus = async () => {
      const authenticated = await checkAuth();
      if (authenticated) {
        navigate('/volunteer/dashboard');
        return;
      }
      
      // Gönüllüleri API'den yükle
      try {
        const volunteersData = await getVolunteers();
        setVolunteers(volunteersData);
      } catch (error) {
        // Hata sessizce yok sayılıyor
      }
    };
    
    checkAuthStatus();
  }, [navigate]);

  const handleSetVolunteers: React.Dispatch<React.SetStateAction<Volunteer[]>> = async (newVolunteers) => {
    const updated = typeof newVolunteers === 'function' 
      ? newVolunteers(volunteers) 
      : newVolunteers;
    setVolunteers(updated);
    // Backend'de otomatik kaydediliyor
  };

  const handleAuthSuccess = () => {
    navigate('/volunteer/dashboard');
  };

  return (
    <AuthScreen
      volunteers={volunteers}
      setVolunteers={handleSetVolunteers}
      setIsAuthenticated={handleAuthSuccess}
      setCurrentView={() => {}}
      setUserMode={() => navigate('/')}
      setCurrentVolunteer={() => {}}
    />
  );
};

export default VolunteerLoginPage;

