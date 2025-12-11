import { Wrench, Brain, Phone, Calendar, CheckCircle, Heart } from 'lucide-react';

interface ServiceDetailScreenProps {
  service: string;
  onBack: () => void;
  onCall: () => void;
}

const ServiceDetailScreen = ({ service, onBack, onCall }: ServiceDetailScreenProps) => {
  const serviceDetails = {
    technical: {
      title: 'Teknik Destek',
      icon: <Wrench size={80} />,
      color: 'purple',
      description: 'Telefon, tablet ve bilgisayar kullanımında size yardımcı olalım',
      features: [
        'Uygulama kurulumu ve kullanımı',
        'Telefon ayarları düzenleme',
        'E-devlet ve e-posta yardımı',
        'WhatsApp, video görüşme kurulumu',
        'Banka uygulamaları rehberliği'
      ]
    },
    psychosocial: {
      title: 'Psikososyal Destek',
      icon: <Brain size={80} />,
      color: 'pink',
      description: 'Sohbet etmek, dinlenilmek ve duygusal destek almak için',
      features: [
        'Yalnızlık hissi ile başa çıkma',
        'Günlük sohbet ve arkadaşlık',
        'Motivasyon ve moral desteği',
        'Duygu paylaşımı ve dinleme',
        'Yaşam deneyimleri paylaşımı'
      ]
    },
    volunteer: {
      title: 'Gönüllü Yardımı',
      icon: <Phone size={80} />,
      color: 'green',
      description: 'Genel konularda size yardımcı olmak için buradayız',
      features: [
        'Günlük işlemlerde rehberlik',
        'Fatura ödeme yardımı',
        'Alışveriş ve sipariş desteği',
        'Ulaşım bilgisi',
        'Genel sorularınız için destek'
      ]
    },
    appointment: {
      title: 'Randevu Yardımı',
      icon: <Calendar size={80} />,
      color: 'orange',
      description: 'Randevularınızı almak ve yönetmek için yardım',
      features: [
        'Hastane ve doktor randevusu alma',
        'Banka işlemleri randevusu',
        'Kamu kurumu randevuları',
        'Randevu hatırlatıcıları',
        'Randevu iptal ve değişiklik işlemleri'
      ]
    },
    health: {
      title: 'Sağlık Desteği',
      icon: <Heart size={80} />,
      color: 'blue',
      description: 'Tıbbi danışma ve sağlık bilgileri için destek',
      features: [
        'Genel sağlık bilgileri',
        'İlaç kullanımı rehberliği',
        'Sağlık kuruluşları bilgisi',
        'Sağlık uygulamaları yardımı',
        'Tıbbi randevu desteği'
      ]
    }
  };

  const detail = serviceDetails[service as keyof typeof serviceDetails];
  const bgColor = detail.color === 'purple' ? 'bg-purple-500' : 
                  detail.color === 'pink' ? 'bg-pink-500' : 
                  detail.color === 'orange' ? 'bg-orange-500' :
                  detail.color === 'blue' ? 'bg-blue-500' : 'bg-green-500';

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-12">
          <button 
            onClick={onBack}
            className="mb-6 text-2xl text-gray-600 hover:text-gray-800 font-semibold"
          >
            ← Geri Dön
          </button>

      <div className={`${bgColor} text-white rounded-2xl p-8 md:p-12 text-center mb-8`}>
        <div className="flex justify-center mb-4">{detail.icon}</div>
        <h2 className="text-4xl md:text-5xl font-bold mb-4">{detail.title}</h2>
        <p className="text-xl md:text-2xl opacity-90">{detail.description}</p>
      </div>

      <div className="mb-8">
        <h3 className="text-3xl font-bold text-gray-800 mb-6">Size nasıl yardımcı olabiliriz:</h3>
        <div className="space-y-4">
          {detail.features.map((feature: string, index: number) => (
            <div key={index} className="flex items-start gap-4 bg-gray-50 p-4 md:p-6 rounded-xl">
              <CheckCircle size={32} className="text-green-500 flex-shrink-0 mt-1" />
              <span className="text-xl md:text-2xl text-gray-700">{feature}</span>
            </div>
          ))}
        </div>
      </div>

      <button 
        onClick={onCall}
        className={`w-full ${bgColor} hover:opacity-90 text-white rounded-2xl p-8 md:p-12 shadow-xl transition-all transform hover:scale-105 flex items-center justify-center gap-6 text-3xl md:text-4xl font-bold`}
      >
        <Phone size={60} />
        Hemen Ara
      </button>
        </div>
      </div>
    </div>
  );
};

export default ServiceDetailScreen;

