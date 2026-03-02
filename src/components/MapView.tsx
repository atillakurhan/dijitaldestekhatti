import { useTranslation } from 'react-i18next';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { Icon } from 'leaflet';
import { Navigation } from 'lucide-react';
import { Request } from '../types';
import 'leaflet/dist/leaflet.css';

const priorityKeyMap: Record<string, string> = { Yüksek: 'high', Orta: 'medium', Düşük: 'low' };
const requestTypeKeyMap: Record<string, string> = {
  'Teknik Yardım': 'type_technical',
  'Psikososyal Destek': 'type_psychosocial',
  'Gönüllü Yardımı': 'type_volunteer',
  'Randevu Yardımı': 'type_appointment',
  'Sağlık Desteği': 'type_health',
  'Acil Durum': 'type_emergency'
};

interface MapViewProps {
  requests: Request[];
  onRequestClick: (request: Request) => void;
}

// Özel marker ikonları
const createCustomIcon = (color: string) => {
  return new Icon({
    iconUrl: `data:image/svg+xml;base64,${btoa(`
      <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="${color}" stroke="white" stroke-width="2">
        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
        <circle cx="12" cy="10" r="3" fill="white"/>
      </svg>
    `)}`,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });
};

const MapView = ({ requests, onRequestClick }: MapViewProps) => {
  const { t } = useTranslation();
  const getPriorityLabel = (p: string) => t(`priority.${priorityKeyMap[p] || 'low'}`);
  const getRequestTypeLabel = (type: string) =>
    requestTypeKeyMap[type] ? t(`createRequest.${requestTypeKeyMap[type]}`) : type;
  const centerLat = 39.0;
  const centerLng = 35.0;

  // Rastgele konumlar oluştur (gerçek uygulamada API'den gelecek)
  const requestsWithLocation = requests.map((req, index) => ({
    ...req,
    location: req.location || {
      lat: centerLat + (Math.random() - 0.5) * 5,
      lng: centerLng + (Math.random() - 0.5) * 5,
      address: `${req.name} - Konum ${index + 1}`
    }
  }));

  const getMarkerColor = (priority: string) => {
    switch (priority) {
      case 'Yüksek':
        return '#ef4444'; // red-500
      case 'Orta':
        return '#f97316'; // orange-500
      default:
        return '#22c55e'; // green-500
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 md:p-6 transition-colors">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl md:text-2xl font-bold dark:text-gray-100">{t('mapView.title')}</h2>
        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          <Navigation size={18} />
          <span>Türkiye</span>
        </div>
      </div>

      {/* Leaflet Harita */}
      <div className="rounded-lg overflow-hidden" style={{ height: '500px' }}>
        <MapContainer
          center={[centerLat, centerLng]}
          zoom={6}
          minZoom={5}
          maxZoom={18}
          style={{ height: '100%', width: '100%' }}
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          {requestsWithLocation.map((req) => {
            if (!req.location) return null;
            
            const markerColor = getMarkerColor(req.priority);
            const customIcon = createCustomIcon(markerColor);

            return (
              <Marker
                key={req.id}
                position={[req.location.lat, req.location.lng]}
                icon={customIcon}
              >
                <Popup>
                  <div className="p-2">
                    <h3 className="font-bold text-lg mb-1 dark:text-gray-100">{req.name}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">{getRequestTypeLabel(req.type)}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-500 mb-2">{req.location.address}</p>
                    <span className={`inline-block px-2 py-1 rounded text-xs font-semibold ${
                      req.priority === 'Yüksek' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300' :
                      req.priority === 'Orta' ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300' :
                      'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                    }`}>
                      {getPriorityLabel(req.priority)}
                    </span>
                    <button
                      onClick={() => onRequestClick(req)}
                      className="mt-2 w-full bg-blue-500 hover:bg-blue-600 text-white py-1 rounded text-sm font-semibold transition-colors"
                    >
                      {t('requests.viewDetails')}
                    </button>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>

      {/* Lejant */}
      <div className="mt-4 flex flex-wrap gap-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-red-500 rounded-full"></div>
          <span className="dark:text-gray-300">{t('mapView.highPriority')}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-orange-500 rounded-full"></div>
          <span className="dark:text-gray-300">{t('mapView.mediumPriority')}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-500 rounded-full"></div>
          <span className="dark:text-gray-300">{t('mapView.lowPriority')}</span>
        </div>
      </div>
    </div>
  );
};

export default MapView;
