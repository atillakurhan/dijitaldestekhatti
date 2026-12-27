import { useEffect } from 'react';
import { BrowserRouter, HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import HomePage from './pages/HomePage';
import ServiceDetailPage from './pages/ServiceDetailPage';
import CallPage from './pages/CallPage';
import VolunteerLoginPage from './pages/VolunteerLoginPage';
import VolunteerDashboardPage from './pages/VolunteerDashboardPage';

import { TANITIM } from './demo';

// Tanıtım sürümü alt klasörde durduğu için adresleri # ile tutar
const Router = TANITIM ? HashRouter : BrowserRouter;

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
};

const DigitalSupportApp = () => {
  return (
    <Router>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/service/:service" element={<ServiceDetailPage />} />
        <Route path="/call" element={<CallPage />} />
        <Route path="/volunteer/login" element={<VolunteerLoginPage />} />
        <Route path="/volunteer/dashboard" element={<VolunteerDashboardPage />} />
        <Route path="/volunteer" element={<Navigate to="/volunteer/login" replace />} />
      </Routes>
    </Router>
  );
};

export default DigitalSupportApp;
