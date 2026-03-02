import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { User, Map, List, MapPin, Phone, FileText, X, MessageCircle, Video, RefreshCw, Search, LayoutGrid } from 'lucide-react';
import { Request } from '../types';
import RequestFilters from './RequestFilters';
import MapView from './MapView';
import { getRequests } from '../utils/requests';

const priorityKeyMap: Record<string, string> = { Yüksek: 'high', Orta: 'medium', Düşük: 'low' };
const requestTypeKeyMap: Record<string, string> = {
  'Teknik Yardım': 'type_technical',
  'Psikososyal Destek': 'type_psychosocial',
  'Gönüllü Yardımı': 'type_volunteer',
  'Randevu Yardımı': 'type_appointment',
  'Sağlık Desteği': 'type_health',
  'Acil Durum': 'type_emergency'
};

interface RequestsListProps {
  requests: Request[];
  setRequests: React.Dispatch<React.SetStateAction<Request[]>>;
  currentVolunteerId?: number;
}

const RequestsList = ({ requests, setRequests, currentVolunteerId: _currentVolunteerId }: RequestsListProps) => {
  const { t, i18n } = useTranslation();
  const [viewMode, setViewMode] = useState<'list' | 'grid' | 'map'>('list');
  const getPriorityLabel = (p: string) => t(`priority.${priorityKeyMap[p] || 'low'}`);
  const getRequestTypeLabel = (type: string) =>
    requestTypeKeyMap[type] ? t(`createRequest.${requestTypeKeyMap[type]}`) : type;
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [selectedPriority, setSelectedPriority] = useState<string | null>(null);
  const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefreshTime, setLastRefreshTime] = useState<Date | null>(null);
  const [showRefreshNotification, setShowRefreshNotification] = useState(false);
  const [newRequestsCount, setNewRequestsCount] = useState(0);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Zamanlayıcı - her saniye güncelle (son yenileme sayacı için)
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000); // Her saniye güncelle

    return () => clearInterval(timer);
  }, []);

  // Manuel yenileme
  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      const previousIds = new Set(requests.map(r => r.id));
      const updatedRequests = await getRequests();
      const newCount = updatedRequests.filter(r => !previousIds.has(r.id)).length;
      
      setRequests(updatedRequests);
      setLastRefreshTime(new Date());
      
      // Bildirim göster
      if (newCount > 0) {
        setNewRequestsCount(newCount);
      }
      setShowRefreshNotification(true);
      setTimeout(() => {
        setShowRefreshNotification(false);
        setNewRequestsCount(0);
      }, 3000);
    } catch (error) {
      alert(t('requests.refreshError'));
    } finally {
      setIsRefreshing(false);
    }
  };

  const acceptRequest = async (id: number) => {
    try {
      const { updateRequest } = await import('../utils/requests');
      await updateRequest(id, { status: 'accepted' });
      setRequests(requests.map((req: Request) => 
        req.id === id ? { ...req, status: 'accepted' } : req
      ));
    } catch (error) {
      alert(t('requests.updateError'));
    }
  };

  // Filtreleme ve arama
  const filteredRequests = requests.filter((req) => {
    const typeMatch = selectedType === null || req.type === selectedType;
    const priorityMatch = selectedPriority === null || req.priority === selectedPriority;
    
    // Arama filtresi
    const searchMatch = searchQuery.trim() === '' || 
      req.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.phone?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.location?.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.notes?.toLowerCase().includes(searchQuery.toLowerCase());
    
    return typeMatch && priorityMatch && searchMatch;
  });

  // Son yenileme zamanını formatla
  const formatLastRefresh = () => {
    if (!lastRefreshTime) return '';
    const diff = Math.floor((currentTime.getTime() - lastRefreshTime.getTime()) / 1000);
    if (diff < 60) return t('requests.secondsAgo', { count: diff });
    if (diff < 3600) return t('requests.minutesAgo', { count: Math.floor(diff / 60) });
    return lastRefreshTime.toLocaleTimeString(i18n.language === 'en' ? 'en-GB' : 'tr-TR', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div>
      {/* Yenileme Bildirimi */}
      {showRefreshNotification && (
        <div className="fixed top-4 right-4 bg-green-500 text-white px-4 py-3 rounded-lg shadow-lg z-[2000] flex items-center gap-2 animate-slide-in">
          <RefreshCw size={20} />
          <div className="flex flex-col">
            <span className="font-semibold">{t('requests.refreshed')}</span>
            {newRequestsCount > 0 && (
              <span className="text-xs opacity-90">{t('requests.newRequestsAdded', { count: newRequestsCount })}</span>
            )}
          </div>
          <button
            onClick={() => {
              setShowRefreshNotification(false);
              setNewRequestsCount(0);
            }}
            className="ml-2 hover:bg-green-600 rounded p-1 transition-colors"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Header ve Kontroller */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 md:p-6 mb-6 transition-colors">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
          <div>
            <h2 className="text-xl md:text-2xl font-bold dark:text-gray-100">{t('requests.title')}</h2>
            {lastRefreshTime && (
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {t('requests.lastRefresh')} {formatLastRefresh()}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {/* Manuel Yenileme */}
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="px-3 py-2 rounded-lg bg-blue-500 hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold transition-colors flex items-center gap-2"
              title={t('requests.refresh')}
            >
              <RefreshCw size={18} className={isRefreshing ? 'animate-spin' : ''} />
              {t('requests.refresh')}
            </button>
            {/* Görünüm Değiştirme */}
            <div className="flex gap-2">
              <button
                onClick={() => setViewMode('list')}
                className={`px-3 py-2 rounded-lg font-semibold transition-colors flex items-center gap-2 ${
                  viewMode === 'list'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
                title={t('requestsList.listView')}
              >
                <List size={18} />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`px-3 py-2 rounded-lg font-semibold transition-colors flex items-center gap-2 ${
                  viewMode === 'grid'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
                title={t('requestsList.gridView')}
              >
                <LayoutGrid size={18} />
              </button>
              <button
                onClick={() => setViewMode('map')}
                className={`px-3 py-2 rounded-lg font-semibold transition-colors flex items-center gap-2 ${
                  viewMode === 'map'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
                title={t('requestsList.mapView')}
              >
                <Map size={18} />
              </button>
            </div>
          </div>
        </div>
        
        {/* Arama Çubuğu */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('requests.searchPlaceholder')}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      {/* Filtreler */}
      <RequestFilters
        selectedType={selectedType}
        selectedPriority={selectedPriority}
        onTypeChange={setSelectedType}
        onPriorityChange={setSelectedPriority}
      />

      {/* Grid Görünümü */}
      {viewMode === 'grid' && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 md:p-6 transition-colors">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredRequests.length === 0 ? (
              <div className="col-span-full text-center py-12 text-gray-500 dark:text-gray-400">
                <p className="text-lg">
                  {searchQuery ? t('requests.noResultsSearch') : t('requests.noResultsFilter')}
                </p>
              </div>
            ) : (
              filteredRequests.map((req: Request) => {
                const isUrgent = req.priority === 'Yüksek' || req.type === 'Acil Durum';
                return (
                  <div
                    key={req.id}
                    className={`rounded-lg p-4 hover:shadow-lg transition-all cursor-pointer ${
                      isUrgent
                        ? 'bg-red-50 dark:bg-red-900/20 border-2 border-red-400 dark:border-red-500 shadow-md'
                        : 'bg-white dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600'
                    }`}
                    onClick={() => setSelectedRequest(req)}
                  >
                    <div className="flex items-start gap-3 mb-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white flex-shrink-0 ${
                        isUrgent ? 'bg-red-600' : 'bg-blue-500'
                      }`}>
                        <User size={20} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className={`text-base font-bold truncate ${
                          isUrgent ? 'text-red-900 dark:text-white' : 'text-gray-800 dark:text-gray-100'
                        }`}>
                          {req.name}
                          {isUrgent && <span className="ml-1 text-red-600 dark:text-red-400 text-xs">🚨</span>}
                        </h3>
                        <p className={`text-sm truncate ${
                          isUrgent ? 'text-red-700 dark:text-gray-300' : 'text-gray-600 dark:text-gray-400'
                        }`}>
                          {getRequestTypeLabel(req.type)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mb-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                        req.priority === 'Yüksek' ? 'bg-red-600 text-white' :
                        req.priority === 'Orta' ? 'bg-orange-500 text-white' :
                        'bg-green-500 text-white'
                      }`}>
                        {getPriorityLabel(req.priority)}
                      </span>
                      <span className={`text-xs ${
                        isUrgent ? 'text-red-600 dark:text-gray-400' : 'text-gray-500 dark:text-gray-500'
                      }`}>
                        {req.time}
                      </span>
                    </div>
                    {req.location && (
                      <div className={`flex items-center gap-1 text-xs truncate ${
                        isUrgent ? 'text-red-600 dark:text-gray-400' : 'text-gray-500 dark:text-gray-400'
                      }`}>
                        <MapPin size={12} />
                        <span className="truncate">{req.location.address}</span>
                      </div>
                    )}
                    <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-600">
                      <span className={`text-xs ${
                        req.status === 'pending' ? 'text-orange-600 dark:text-orange-400' :
                        req.status === 'accepted' ? 'text-green-600 dark:text-green-400' :
                        'text-blue-600 dark:text-blue-400'
                      }`}>
                        {req.status === 'pending' ? t('volunteer.pending') :
                         req.status === 'accepted' ? t('volunteer.accepted') :
                         t('requests.inProgress')}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Harita Görünümü */}
      {viewMode === 'map' && (
        <MapView
          requests={filteredRequests}
          onRequestClick={(req) => setSelectedRequest(req)}
        />
      )}

      {/* Liste Görünümü */}
      {viewMode === 'list' && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 md:p-6 transition-colors">
          <div className="space-y-4">
            {filteredRequests.length === 0 ? (
              <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                <p className="text-lg">
                  {searchQuery ? t('requests.noResultsSearch') : t('requests.noResultsFilter')}
                </p>
              </div>
            ) : (
              filteredRequests.map((req: Request) => {
                const isUrgent = req.priority === 'Yüksek' || req.type === 'Acil Durum';
                
                return (
                  <div 
                    key={req.id} 
                    className={`rounded-lg p-4 md:p-6 hover:shadow-lg transition-all ${
                      isUrgent 
                        ? 'bg-red-50 dark:bg-red-900/20 border-2 border-red-400 dark:border-red-500 shadow-md' 
                        : 'bg-white dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600'
                    }`}
                  >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 md:w-16 md:h-16 rounded-full flex items-center justify-center text-white flex-shrink-0 ${
                        isUrgent ? 'bg-red-600' : 'bg-blue-500'
                      }`}>
                        <User size={24} className="md:w-8 md:h-8" />
                      </div>
                      <div>
                        <h3 className={`text-lg md:text-xl font-bold ${
                          isUrgent ? 'text-red-900 dark:text-white' : 'text-gray-800 dark:text-gray-100'
                        }`}>
                          {req.name}
                          {isUrgent && (
                            <span className="ml-2 text-red-600 dark:text-red-400 text-sm">🚨 {t('dashboard.urgent')}</span>
                          )}
                        </h3>
                        <p className={`text-sm md:text-base ${
                          isUrgent ? 'text-red-700 dark:text-gray-300' : 'text-gray-600 dark:text-gray-400'
                        }`}>
                          {getRequestTypeLabel(req.type)}
                        </p>
                        <p className={`text-xs md:text-sm ${
                          isUrgent ? 'text-red-600 dark:text-gray-400' : 'text-gray-500 dark:text-gray-500'
                        }`}>
                          {req.time}
                        </p>
                        {req.location && (
                          <div className={`flex items-center gap-1 mt-1 text-xs ${
                            isUrgent ? 'text-red-600 dark:text-gray-400' : 'text-gray-500 dark:text-gray-400'
                          }`}>
                            <MapPin size={14} />
                            <span>{req.location.address}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <span className={`px-3 md:px-4 py-1 md:py-2 rounded-full text-xs md:text-sm font-bold ${
                      req.priority === 'Yüksek' ? 'bg-red-600 text-white ring-2 ring-red-300' :
                      req.priority === 'Orta' ? 'bg-orange-500 text-white' :
                      'bg-green-500 text-white'
                    }`}>
                      {getPriorityLabel(req.priority)} {t('requests.priorityLabel')}
                    </span>
                  </div>
                  
                  <div className="flex flex-col md:flex-row gap-3">
                    <button 
                      onClick={() => setSelectedRequest(req)}
                      className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
                    >
                      <FileText size={18} />
                      {t('requests.viewDetails')}
                    </button>
                    {req.status === 'pending' && (
                      <button 
                        onClick={() => acceptRequest(req.id)}
                        className="flex-1 bg-green-500 hover:bg-green-600 text-white py-3 rounded-lg font-semibold transition-colors"
                      >
                        {t('requests.acceptRequest')}
                      </button>
                    )}
                    {req.status === 'accepted' && (
                      <div className="flex-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 py-3 rounded-lg text-center font-semibold transition-colors">
                        ✓ {t('volunteer.accepted')}
                      </div>
                    )}
                    {req.status === 'in_progress' && (
                      <div className="flex-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 py-3 rounded-lg text-center font-semibold transition-colors">
                        {t('requests.inProgress')}
                      </div>
                    )}
                  </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Detay Modal */}
      {selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-[1000]">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto relative z-[1001] transition-colors">
            <button
              onClick={() => setSelectedRequest(null)}
              className="absolute top-4 right-4 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
            >
              <X size={24} />
            </button>
            
            <h3 className="text-2xl md:text-3xl font-bold mb-6 text-gray-800 dark:text-gray-100">{selectedRequest.name}</h3>
            
            <div className="space-y-4">
              {/* Temel Bilgiler */}
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 transition-colors">
                <h4 className="font-bold text-lg mb-3 text-blue-800 dark:text-blue-300">{t('requests.basicInfo')}</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <span className="text-gray-600 dark:text-gray-400 font-semibold">{t('requests.requestType')}</span>
                    <p className="text-gray-800 dark:text-gray-200">{getRequestTypeLabel(selectedRequest.type)}</p>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-gray-400 font-semibold">{t('requests.priorityLabel')}:</span>
                    <span className={`ml-2 px-3 py-1 rounded-full text-sm font-bold ${
                      selectedRequest.priority === 'Yüksek' ? 'bg-red-500 text-white' :
                      selectedRequest.priority === 'Orta' ? 'bg-orange-500 text-white' :
                      'bg-green-500 text-white'
                    }`}>
                      {getPriorityLabel(selectedRequest.priority)}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-gray-400 font-semibold">{t('requests.status')}</span>
                    <p className="text-gray-800 dark:text-gray-200">
                      {selectedRequest.status === 'pending' ? t('volunteer.pending') :
                       selectedRequest.status === 'accepted' ? t('volunteer.accepted') :
                       t('requests.inProgress')}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-gray-400 font-semibold">{t('requests.requestTime')}</span>
                    <p className="text-gray-800 dark:text-gray-200">{selectedRequest.time}</p>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 transition-colors">
                <h4 className="font-bold text-lg mb-3 text-gray-800 dark:text-gray-200">{t('requests.contactInfo')}</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {selectedRequest.phone && (
                    <div className="flex items-center gap-2">
                      <Phone size={18} className="text-gray-600 dark:text-gray-400" />
                      <div>
                        <span className="text-gray-600 dark:text-gray-400 font-semibold block text-sm">{t('requests.phone')}</span>
                        <a href={`tel:${selectedRequest.phone}`} className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300">
                          {selectedRequest.phone}
                        </a>
                      </div>
                    </div>
                  )}
                  {selectedRequest.age && (
                    <div>
                      <span className="text-gray-600 dark:text-gray-400 font-semibold">{t('requests.age')}</span>
                      <p className="text-gray-800 dark:text-gray-200">{selectedRequest.age}</p>
                    </div>
                  )}
                  {selectedRequest.gender && (
                    <div>
                      <span className="text-gray-600 dark:text-gray-400 font-semibold">{t('requests.gender')}</span>
                      <p className="text-gray-800 dark:text-gray-200">{selectedRequest.gender}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Konum Bilgisi */}
              {selectedRequest.location && (
                <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4 transition-colors">
                  <h4 className="font-bold text-lg mb-3 text-green-800 dark:text-green-300 flex items-center gap-2">
                    <MapPin size={20} />
                    {t('requests.locationInfo')}
                  </h4>
                  <div className="space-y-2">
                    {selectedRequest.location.city && (
                      <p className="text-gray-800 dark:text-gray-200"><strong>{t('requests.city')}</strong> {selectedRequest.location.city}</p>
                    )}
                    {selectedRequest.location.district && (
                      <p className="text-gray-800 dark:text-gray-200"><strong>İlçe:</strong> {selectedRequest.location.district}</p>
                    )}
                    {selectedRequest.location.neighborhood && (
                      <p className="text-gray-800 dark:text-gray-200"><strong>Mahalle:</strong> {selectedRequest.location.neighborhood}</p>
                    )}
                    {selectedRequest.location.street && (
                      <p className="text-gray-800 dark:text-gray-200"><strong>Sokak:</strong> {selectedRequest.location.street}</p>
                    )}
                    {selectedRequest.location.apartmentNo && (
                      <p className="text-gray-800 dark:text-gray-200"><strong>Apartman No:</strong> {selectedRequest.location.apartmentNo}</p>
                    )}
                    <p className="text-gray-800 dark:text-gray-200 mt-2"><strong>Tam Adres:</strong> {selectedRequest.location.address}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                      Koordinatlar: {selectedRequest.location.lat.toFixed(4)}, {selectedRequest.location.lng.toFixed(4)}
                    </p>
                  </div>
                </div>
              )}

              {/* Notlar */}
              {selectedRequest.notes && (
                <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-4 transition-colors">
                  <h4 className="font-bold text-lg mb-3 text-yellow-800 dark:text-yellow-300 flex items-center gap-2">
                    <FileText size={20} />
                    Notlar
                  </h4>
                  <p className="text-gray-800 dark:text-gray-200 whitespace-pre-wrap">{selectedRequest.notes}</p>
                </div>
              )}

              {/* İletişim Butonları */}
              {selectedRequest.phone && (
                <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4 transition-colors">
                  <h4 className="font-bold text-lg mb-3 text-purple-800 dark:text-purple-300">İletişim</h4>
                  <div className="flex gap-3">
                    <a
                      href={`tel:${selectedRequest.phone}`}
                      className="flex-1 bg-green-500 hover:bg-green-600 text-white py-3 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
                    >
                      <Phone size={20} />
                      {t('requests.call')}
                    </a>
                    <button
                      onClick={() => {
                        if (selectedRequest.phone) {
                          const whatsappUrl = `https://wa.me/90${selectedRequest.phone.replace(/\D/g, '')}`;
                          window.open(whatsappUrl, '_blank');
                        }
                      }}
                      className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
                    >
                      <MessageCircle size={20} />
                      {t('requests.sendMessage')}
                    </button>
                    <button
                      onClick={() => {
                        // Video görüşme (gerçek uygulamada entegrasyon olacak)
                        alert(t('requestsList.videoComingSoon'));
                      }}
                      className="flex-1 bg-purple-500 hover:bg-purple-600 text-white py-3 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
                    >
                      <Video size={20} />
                      {t('requestsList.videoCall')}
                    </button>
                  </div>
                </div>
              )}

              {/* Aksiyon Butonları */}
              {selectedRequest.status === 'pending' && (
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => {
                      acceptRequest(selectedRequest.id);
                      setSelectedRequest(null);
                    }}
                    className="flex-1 bg-green-500 hover:bg-green-600 text-white py-3 rounded-lg font-semibold transition-colors"
                  >
                    {t('requests.acceptRequest')}
                  </button>
                  <button
                    onClick={() => setSelectedRequest(null)}
                    className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 py-3 rounded-lg font-semibold transition-colors"
                  >
                    {t('common.close')}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RequestsList;
