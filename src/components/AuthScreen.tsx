import { useState, useEffect } from 'react';
import { Shield, LogIn, UserPlus, Lock, Mail } from 'lucide-react';
import { Volunteer } from '../types';
import { login } from '../utils/auth';
import { volunteersApi } from '../utils/api';
import { useNavigate } from 'react-router-dom';

interface AuthScreenProps {
  volunteers: Volunteer[];
  setVolunteers: React.Dispatch<React.SetStateAction<Volunteer[]>>;
  setIsAuthenticated: (value: boolean) => void;
  setCurrentView: (view: string) => void;
  setUserMode: (mode: string) => void;
  setCurrentVolunteer: (volunteer: Volunteer | null) => void;
}

const AuthScreen = ({ setVolunteers, setIsAuthenticated, setCurrentVolunteer, setUserMode }: AuthScreenProps) => {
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
      setError(err.message || 'E-posta veya şifre hatalı!');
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
      setError('Telefon numarası gereklidir!');
      setLoading(false);
      return;
    }
    // Telefon numarasından sadece rakamları al
    const phoneDigits = formData.phone.replace(/\D/g, '');
    // 11 haneli ve 0 ile başlamalı
    if (phoneDigits.length !== 11 || !phoneDigits.startsWith('0')) {
      setError('Telefon numarası 11 haneli olmalı ve 0 ile başlamalıdır (örn: 05321234567)');
      setLoading(false);
      return;
    }
    
    if (formData.password !== formData.confirmPassword) {
      setError('Şifreler eşleşmiyor!');
      setLoading(false);
      return;
    }
    if (formData.password.length < 6) {
      setError('Şifre en az 6 karakter olmalıdır!');
      setLoading(false);
      return;
    }
    
    try {
      await volunteersApi.create({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        phone: formData.phone
      });
      
      // Gönüllü listesini güncelle
      const { getVolunteers } = await import('../utils/auth');
      const updatedVolunteers = await getVolunteers();
      setVolunteers(updatedVolunteers);
      
      // Otomatik giriş yap
      const volunteer = await login(formData.email, formData.password);
      setCurrentVolunteer(volunteer);
      setIsAuthenticated(true);
      setError('');
      navigate('/volunteer/dashboard');
    } catch (err: any) {
      setError(err.message || 'Kayıt sırasında bir hata oluştu!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 md:p-12 max-w-md w-full">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-blue-500 rounded-full mx-auto mb-4 flex items-center justify-center">
            <Shield size={40} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Gönüllü Girişi</h1>
          <p className="text-gray-600">Güvenli Giriş Sistemi</p>
        </div>

        {/* Tab Switcher */}
        <div className="flex gap-2 mb-6 bg-gray-100 p-1 rounded-lg">
          <button 
            onClick={() => { setAuthMode('login'); setError(''); }}
            className={`flex-1 py-3 rounded-lg font-semibold transition-all ${authMode === 'login' ? 'bg-white text-blue-600 shadow-md' : 'text-gray-600'}`}
          >
            <LogIn size={20} className="inline mr-2" />
            Giriş Yap
          </button>
          <button 
            onClick={() => { setAuthMode('register'); setError(''); }}
            className={`flex-1 py-3 rounded-lg font-semibold transition-all ${authMode === 'register' ? 'bg-white text-blue-600 shadow-md' : 'text-gray-600'}`}
          >
            <UserPlus size={20} className="inline mr-2" />
            Kayıt Ol
          </button>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        {authMode === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-gray-700 font-semibold mb-2 flex items-center gap-2">
                <Mail size={18} />
                E-posta
              </label>
              <input 
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="ornek@email.com"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 font-semibold mb-2 flex items-center gap-2">
                <Lock size={18} />
                Şifre
              </label>
              <input 
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="••••••"
                required
              />
            </div>
            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-blue-500 hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white py-4 rounded-lg font-bold text-lg transition-colors"
            >
              {loading ? 'Giriş yapılıyor...' : 'Giriş Yap'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-gray-700 font-semibold mb-2">Ad Soyad</label>
              <input 
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Adınız Soyadınız"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 font-semibold mb-2">E-posta</label>
              <input 
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="ornek@email.com"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 font-semibold mb-2">Telefon</label>
              <input 
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="05XX XXX XX XX"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 font-semibold mb-2">Şifre</label>
              <input 
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="En az 6 karakter"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 font-semibold mb-2">Şifre Tekrar</label>
              <input 
                type="password"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Şifrenizi tekrar girin"
                required
              />
            </div>
            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-purple-500 hover:bg-purple-600 disabled:opacity-50 disabled:cursor-not-allowed text-white py-4 rounded-lg font-bold text-lg transition-colors"
            >
              {loading ? 'Kayıt yapılıyor...' : 'Kayıt Ol'}
            </button>
          </form>
        )}

        <div className="mt-6 text-center">
          <button 
            onClick={() => setUserMode('senior')}
            className="text-blue-600 hover:text-blue-800 font-semibold"
          >
            ← Yaşlı Paneline Dön
          </button>
        </div>

        {authMode === 'login' && (
          <div className="mt-4 p-4 bg-blue-50 rounded-lg text-sm">
            <strong className="block mb-2 text-blue-800">Demo Hesaplar:</strong>
            <div className="space-y-1 text-gray-700">
              <div>📧 mehmet@example.com</div>
              <div>🔑 123456</div>
              <div className="mt-2">veya</div>
              <div>📧 ayse@example.com</div>
              <div>🔑 123456</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthScreen;

