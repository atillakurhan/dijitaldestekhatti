import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import HomePage from './pages/HomePage';
import ServiceDetailPage from './pages/ServiceDetailPage';
import CallPage from './pages/CallPage';
import VolunteerLoginPage from './pages/VolunteerLoginPage';
import VolunteerDashboardPage from './pages/VolunteerDashboardPage';

const DigitalSupportApp = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/service/:service" element={<ServiceDetailPage />} />
        <Route path="/call" element={<CallPage />} />
        <Route path="/volunteer/login" element={<VolunteerLoginPage />} />
        <Route path="/volunteer/dashboard" element={<VolunteerDashboardPage />} />
        <Route path="/volunteer" element={<Navigate to="/volunteer/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default DigitalSupportApp;
