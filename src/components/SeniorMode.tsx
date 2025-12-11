import { useState } from 'react';
import { Phone, AlertCircle, Heart, Calendar, Wrench, Brain, MessageSquare } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AnnouncementView from './AnnouncementView';
import FeedbackForm from './FeedbackForm';

interface SeniorModeProps {
  setUserMode: (mode: string) => void;
  setIsAuthenticated: (value: boolean) => void;
}

const SeniorMode = ({ 
  setUserMode,
  setIsAuthenticated
}: SeniorModeProps) => {
  const navigate = useNavigate();
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  
  return (
  <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white p-4 md:p-8">
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl md:text-5xl font-bold text-blue-600 mb-4">Dijital Destek Hattı</h1>
        <p className="text-2xl md:text-3xl text-gray-700">Merhaba! Size nasıl yardımcı olabiliriz?</p>
      </div>

      {/* Duyurular */}
      <AnnouncementView />

      {/* Main Buttons */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        <button 
          onClick={() => navigate('/service/technical')}
          className="bg-purple-500 hover:bg-purple-600 text-white rounded-3xl p-8 md:p-12 shadow-2xl transition-all transform hover:scale-105 flex flex-col items-center justify-center gap-4"
        >
          <Wrench size={60} className="md:w-20 md:h-20" />
          <span className="text-3xl md:text-4xl font-bold text-center">Teknik Destek</span>
          <span className="text-lg md:text-xl opacity-90">Telefon, tablet, bilgisayar yardımı</span>
        </button>

        <button 
          onClick={() => navigate('/service/psychosocial')}
          className="bg-pink-500 hover:bg-pink-600 text-white rounded-3xl p-8 md:p-12 shadow-2xl transition-all transform hover:scale-105 flex flex-col items-center justify-center gap-4"
        >
          <Brain size={60} className="md:w-20 md:h-20" />
          <span className="text-3xl md:text-4xl font-bold text-center">Psikososyal Destek</span>
          <span className="text-lg md:text-xl opacity-90">Sohbet, duygusal destek</span>
        </button>

        <button 
          onClick={() => navigate('/service/volunteer')}
          className="bg-green-500 hover:bg-green-600 text-white rounded-3xl p-8 md:p-12 shadow-2xl transition-all transform hover:scale-105 flex flex-col items-center justify-center gap-4"
        >
          <Phone size={60} className="md:w-20 md:h-20" />
          <span className="text-3xl md:text-4xl font-bold text-center">Gönüllü Çağır</span>
          <span className="text-lg md:text-xl opacity-90">Genel yardım ve rehberlik</span>
        </button>

        <button 
          onClick={() => navigate('/call')}
          className="bg-red-500 hover:bg-red-600 text-white rounded-3xl p-8 md:p-12 shadow-2xl transition-all transform hover:scale-105 flex flex-col items-center justify-center gap-4"
        >
          <AlertCircle size={60} className="md:w-20 md:h-20" />
          <span className="text-3xl md:text-4xl font-bold text-center">Acil Durum</span>
          <span className="text-lg md:text-xl opacity-90">112 ve sağlık desteği</span>
        </button>

        <button 
          onClick={() => navigate('/service/health')}
          className="bg-blue-500 hover:bg-blue-600 text-white rounded-3xl p-8 md:p-12 shadow-2xl transition-all transform hover:scale-105 flex flex-col items-center justify-center gap-4"
        >
          <Heart size={60} className="md:w-20 md:h-20" />
          <span className="text-3xl md:text-4xl font-bold text-center">Sağlık Desteği</span>
          <span className="text-lg md:text-xl opacity-90">Tıbbi danışma ve bilgi</span>
        </button>

        <button 
          onClick={() => navigate('/service/appointment')}
          className="bg-orange-500 hover:bg-orange-600 text-white rounded-3xl p-8 md:p-12 shadow-2xl transition-all transform hover:scale-105 flex flex-col items-center justify-center gap-4"
        >
          <Calendar size={60} className="md:w-20 md:h-20" />
          <span className="text-3xl md:text-4xl font-bold text-center">Randevu Yardımı</span>
          <span className="text-lg md:text-xl opacity-90">Doktor, banka, kurum randevuları</span>
        </button>
      </div>

      {/* Geri Bildirim Butonu */}
      <div className="mt-8 text-center">
        <button 
          onClick={() => setShowFeedbackForm(true)}
          className="bg-yellow-500 hover:bg-yellow-600 text-white rounded-2xl px-8 py-4 shadow-lg transition-all transform hover:scale-105 flex items-center justify-center gap-3 mx-auto"
        >
          <MessageSquare size={24} />
          <span className="text-xl md:text-2xl font-bold">Geri Bildirim Gönder</span>
        </button>
      </div>

      {/* Mode Switcher */}
      <div className="mt-12 text-center">
        <button 
          onClick={() => {
            setUserMode('volunteer');
            setIsAuthenticated(false);
          }}
          className="text-xl md:text-2xl text-blue-600 underline hover:text-blue-800"
        >
          Gönüllü Paneline Geç
        </button>
      </div>

      {/* Geri Bildirim Formu */}
      {showFeedbackForm && (
        <FeedbackForm
          onClose={() => setShowFeedbackForm(false)}
          onSuccess={() => {
            alert('Geri bildiriminiz başarıyla gönderildi. Teşekkür ederiz!');
          }}
        />
      )}
    </div>
  </div>
  );
};

export default SeniorMode;

