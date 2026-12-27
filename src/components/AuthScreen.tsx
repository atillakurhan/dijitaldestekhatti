import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Shield, LogIn, UserPlus, Lock, Mail, Moon, Sun, CheckCircle } from 'lucide-react';
import { Volunteer } from '../types';
import { login } from '../utils/auth';
import { volunteersApi } from '../utils/api';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import LanguageSwitcher from './LanguageSwitcher';
import { TANITIM } from '../demo';

interface AuthScreenProps {
  volunteers: Volunteer[];
  setVolunteers: React.Dispatch<React.SetStateAction<Volunteer[]>>;
  setIsAuthenticated: (value: boolean) => void;
  setCurrentView: (view: string) => void;
  setUserMode: (mode: string) => void;
  setCurrentVolunteer: (volunteer: Volunteer | null) => void;
}

const AuthScreen = ({ setVolunteers: _setVolunteers, setIsAuthenticated, setCurrentVolunteer, setUserMode }: AuthScreenProps) => {
  const { t } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [applicationSubmitted, setApplicationSubmitted] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState('');
  const navigate = useNavigate();

  // Auth mode değiştiğinde form verilerini temizle
  useEffect(() => {
    setFormData({
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      phone: ''
    });
    setError('');
  }, [authMode]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const volunteer = await login(formData.email, formData.password);
      setCurrentVolunteer(volunteer);
      setIsAuthenticated(true);
      setError('');
      navigate('/volunteer/dashboard');
    } catch (err: any) {
      setError(err.message || t('auth.loginError'));
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    // Telefon numarası kontrolü
    if (!formData.phone.trim()) {
      setError(t('auth.phoneRequired'));
      setLoading(false);
      return;
    }
    // Telefon numarasından sadece rakamları al
    const phoneDigits = formData.phone.replace(/\D/g, '');
    // 11 haneli ve 0 ile başlamalı
    if (phoneDigits.length !== 11 || !phoneDigits.startsWith('0')) {
      setError(t('auth.phoneFormat'));
      setLoading(false);
      return;
    }
    
    if (formData.password !== formData.confirmPassword) {
      setError(t('auth.passwordsDontMatch'));
      setLoading(false);
      return;
    }
    if (formData.password.length < 8) {
      setError(t('auth.passwordMin'));
      setLoading(false);
      return;
    }
    
    try {
      const response = await volunteersApi.create({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        phone: formData.phone
      });
      
      // Başvuru başarılı - response kontrolü
      if (response && response.id) {
        // Email'i kaydet (başarı mesajında gösterilecek)
        setSubmittedEmail(formData.email);
        setApplicationSubmitted(true);
        setError('');
        
        // Formu temizle
        setFormData({
          name: '',
          email: '',
          password: '',
          confirmPassword: '',
          phone: ''
        });
      } else {
        // Beklenmeyen response
        setSubmittedEmail(formData.email);
        setApplicationSubmitted(true);
        setError('');
      }
    } catch (err: any) {
      setError(err.message || t('auth.registerError'));
      setApplicationSubmitted(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4 transition-colors">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl px-8 pb-8 pt-20 md:px-12 md:pb-12 max-w-md w-full transition-colors relative">
        <div className="absolute top-4 right-4 flex items-center gap-2">
          <LanguageSwitcher isAuthenticated={false} />
          <button 
            onClick={toggleTheme}
            className="px-3 py-2 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors flex items-center gap-2 shadow-md"
            title={theme === 'dark' ? t('common.switchToLight') : t('common.switchToDark')}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-blue-500 dark:bg-blue-600 rounded-full mx-auto mb-4 flex items-center justify-center transition-colors">
            <Shield size={40} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-2 transition-colors">{t('auth.volunteerLogin')}</h1>
          <p className="text-gray-600 dark:text-gray-400 transition-colors">{t('auth.secureLogin')}</p>
        </div>

        {TANITIM ? (
          <button
            onClick={async () => {
              const { enterAsVolunteer } = await import('../demo/demoApi');
              enterAsVolunteer();
              setIsAuthenticated(true);
            }}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-xl font-bold text-lg transition-colors"
          >
            {t('auth.sampleVolunteer')}
          </button>
        ) : (<>
        {/* Tab Switcher */}
        <div className="flex gap-2 mb-6 bg-gray-100 dark:bg-gray-700 p-1 rounded-lg transition-colors">
          <button 
            onClick={() => { setAuthMode('login'); setError(''); }}
            className={`flex-1 py-3 rounded-lg font-semibold transition-all ${authMode === 'login' ? 'bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow-md' : 'text-gray-600 dark:text-gray-300'}`}
          >
            <LogIn size={20} className="inline mr-2" />
            {t('auth.login')}
          </button>
          <button 
            onClick={() => { 
              setAuthMode('register'); 
              setError(''); 
              setApplicationSubmitted(false);
              setSubmittedEmail('');
            }}
            className={`flex-1 py-3 rounded-lg font-semibold transition-all ${authMode === 'register' ? 'bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow-md' : 'text-gray-600 dark:text-gray-300'}`}
          >
            <UserPlus size={20} className="inline mr-2" />
            {t('auth.register')}
          </button>
        </div>

        {error && (
          <div className="bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg mb-4 transition-colors">
            {error}
          </div>
        )}

        {applicationSubmitted ? (
          <div className="text-center py-8 animate-fade-in">
            <div className="w-20 h-20 bg-green-500 dark:bg-green-600 rounded-full mx-auto mb-6 flex items-center justify-center animate-bounce">
              <CheckCircle size={40} className="text-white" />
            </div>
            <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-3">
              ✅ {t('auth.applicationReceived')}
            </h2>
            <div className="bg-green-50 dark:bg-green-900/20 border-2 border-green-200 dark:border-green-700 rounded-lg p-6 mb-6">
              <p className="text-lg text-gray-700 dark:text-gray-300 mb-3 font-semibold">
                {t('auth.applicationReceivedDesc')}
              </p>
              <p className="text-gray-600 dark:text-gray-400 mb-2">
                📧 {t('auth.emailNotifyBefore')} <strong>{submittedEmail || t('auth.emailNotifyFallback')}</strong> {t('auth.emailNotifyAfter')}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-500 mt-4">
                ⏳ {t('auth.afterApproval')}
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setApplicationSubmitted(false);
                  setAuthMode('login');
                }}
                className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-lg font-semibold transition-colors shadow-md"
              >
                {t('auth.backToLogin')}
              </button>
              <button
                onClick={() => {
                  setApplicationSubmitted(false);
                  setAuthMode('register');
                  setFormData({
                    name: '',
                    email: '',
                    password: '',
                    confirmPassword: '',
                    phone: ''
                  });
                }}
                className="flex-1 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 py-3 rounded-lg font-semibold transition-colors"
              >
                {t('auth.newApplication')}
              </button>
            </div>
          </div>
        ) : authMode === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2 flex items-center gap-2 transition-colors">
                <Mail size={18} />
                {t('auth.email')}
              </label>
              <input 
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                placeholder="ornek@email.com"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2 flex items-center gap-2 transition-colors">
                <Lock size={18} />
                {t('auth.password')}
              </label>
              <input 
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                placeholder="••••••"
                required
              />
            </div>
            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-blue-500 hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white py-4 rounded-lg font-bold text-lg transition-colors"
            >
              {loading ? t('auth.loggingIn') : t('auth.login')}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2 transition-colors">{t('auth.name')}</label>
              <input 
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                placeholder={t('auth.namePlaceholder')}
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2 transition-colors">{t('auth.email')}</label>
              <input 
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                placeholder="ornek@email.com"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2 transition-colors">
                {t('auth.phone')} <span className="text-red-500">*</span>
              </label>
              <input 
                type="tel"
                value={formData.phone}
                onChange={(e) => {
                  // Sadece rakam ve boşluk bırak
                  const value = e.target.value.replace(/[^\d\s]/g, '');
                  setFormData({...formData, phone: value});
                }}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                placeholder="0555 000 00 00"
                required
                maxLength={14}
              />
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {t('auth.phoneHint')}
              </p>
            </div>
            <div>
              <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2 transition-colors">
                {t('auth.password')} <span className="text-red-500">*</span>
              </label>
              <input 
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                  formData.password.length > 0 && formData.password.length < 8
                    ? 'border-red-300 dark:border-red-600 bg-red-50 dark:bg-red-900/20'
                    : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700'
                } text-gray-900 dark:text-gray-100 focus:ring-blue-500`}
                placeholder={t('auth.passwordPlaceholder')}
                required
                minLength={8}
              />
              <div className="mt-1">
                {formData.password.length > 0 && formData.password.length < 8 && (
                  <p className="text-xs text-red-500">{t('auth.passwordMin')}</p>
                )}
                {formData.password.length >= 6 && (
                  <p className="text-xs text-green-500">{t('auth.passwordOk')}</p>
                )}
              </div>
            </div>
            <div>
              <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2 transition-colors">
                {t('auth.confirmPassword')} <span className="text-red-500">*</span>
              </label>
              <input 
                type="password"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                  formData.confirmPassword.length > 0 && formData.password !== formData.confirmPassword
                    ? 'border-red-300 dark:border-red-600 bg-red-50 dark:bg-red-900/20'
                    : formData.confirmPassword.length > 0 && formData.password === formData.confirmPassword
                    ? 'border-green-300 dark:border-green-600 bg-green-50 dark:bg-green-900/20'
                    : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700'
                } text-gray-900 dark:text-gray-100 focus:ring-blue-500`}
                placeholder={t('auth.confirmPasswordPlaceholder')}
                required
              />
              <div className="mt-1">
                {formData.confirmPassword.length > 0 && formData.password !== formData.confirmPassword && (
                  <p className="text-xs text-red-500">{t('auth.passwordsDontMatch')}</p>
                )}
                {formData.confirmPassword.length > 0 && formData.password === formData.confirmPassword && formData.password.length >= 6 && (
                  <p className="text-xs text-green-500">{t('auth.passwordsMatch')}</p>
                )}
              </div>
            </div>
            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-purple-500 hover:bg-purple-600 disabled:opacity-50 disabled:cursor-not-allowed text-white py-4 rounded-lg font-bold text-lg transition-colors"
            >
              {loading ? t('auth.submitting') : t('auth.submitApplication')}
            </button>
            <p className="text-xs text-center text-gray-500 dark:text-gray-400 mt-2">
              {t('auth.applicationNote')}
            </p>
          </form>
        )}
        </>)}

        <div className="mt-6 text-center">
          <button 
            onClick={() => setUserMode('senior')}
            className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-semibold transition-colors"
          >
            {t('auth.backToSenior')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthScreen;

