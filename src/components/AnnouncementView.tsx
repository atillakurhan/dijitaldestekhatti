import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Megaphone, X, AlertCircle } from 'lucide-react';
import { Announcement } from '../types';
import { getAnnouncements } from '../utils/announcements';

const AnnouncementView = () => {
  const { t, i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const lang = (i18n.language === 'en' ? 'en' : 'tr') as 'tr' | 'en';

  useEffect(() => {
    const loadAnnouncements = async () => {
      try {
        const loaded = await getAnnouncements(lang);
        setAnnouncements(loaded);
      } catch (error) {
        // Hata sessizce yok sayılıyor
      }
    };
    loadAnnouncements();
    const interval = setInterval(loadAnnouncements, 5000);
    return () => clearInterval(interval);
  }, [lang]);

  const urgentAnnouncements = announcements.filter(a => a.priority === 'urgent');
  const normalAnnouncements = announcements.filter(a => a.priority === 'normal');

  return (
    <>
      {/* Duyuru Butonu - Acil duyuru varsa vurgula */}
      {urgentAnnouncements.length > 0 && (
        <div className="mb-6">
          <button
            onClick={() => setIsOpen(true)}
            className="w-full bg-red-500 hover:bg-red-600 text-white rounded-2xl p-6 shadow-xl transition-all transform hover:scale-105 flex items-center justify-center gap-4"
          >
            <AlertCircle size={40} className="animate-pulse" />
            <div className="text-left">
              <p className="text-2xl md:text-3xl font-bold">{t('announcements.urgentAnnouncement')}</p>
              <p className="text-lg md:text-xl opacity-90">{t('announcements.urgentCount', { count: urgentAnnouncements.length })}</p>
            </div>
            <Megaphone size={40} />
          </button>
        </div>
      )}

      {/* Normal Duyuru Butonu */}
      {urgentAnnouncements.length === 0 && announcements.length > 0 && (
        <div className="mb-6">
          <button
            onClick={() => setIsOpen(true)}
            className="w-full bg-orange-500 hover:bg-orange-600 text-white rounded-2xl p-4 shadow-lg transition-all flex items-center justify-center gap-3"
          >
            <Megaphone size={28} />
            <span className="text-xl md:text-2xl font-bold">{t('announcements.announcementsCount', { count: announcements.length })}</span>
          </button>
        </div>
      )}

      {/* Duyuru Modal */}
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-[1000]">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-3xl w-full max-h-[90vh] overflow-y-auto relative z-[1001]">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-2">
                <Megaphone size={28} className="text-orange-600" />
                {t('announcements.title')}
              </h2>
              <button
                onClick={() => setIsOpen(false)}
                className="text-gray-500 hover:text-gray-700 transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            {/* Duyurular Listesi */}
            <div className="space-y-4">
              {announcements.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <Megaphone size={48} className="mx-auto mb-4 opacity-50" />
                  <p className="text-lg">{t('announcements.noAnnouncements')}</p>
                </div>
              ) : (
                <>
                  {/* Acil Duyurular */}
                  {urgentAnnouncements.length > 0 && (
                    <div>
                      <h3 className="font-bold text-xl mb-3 text-red-600 flex items-center gap-2">
                        <AlertCircle size={24} />
                        {t('announcements.urgentSection')}
                      </h3>
                      <div className="space-y-3">
                        {urgentAnnouncements.map((announcement) => (
                          <div
                            key={announcement.id}
                            className="bg-red-50 border-2 border-red-300 rounded-lg p-4 md:p-6"
                          >
                            <div className="flex items-start justify-between mb-2">
                              <h4 className="font-bold text-xl md:text-2xl text-red-800">{announcement.title}</h4>
                              <span className="text-xs md:text-sm text-gray-500">{announcement.createdAt}</span>
                            </div>
                            <p className="text-gray-800 text-lg md:text-xl whitespace-pre-wrap">{announcement.message}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Normal Duyurular */}
                  {normalAnnouncements.length > 0 && (
                    <div>
                      {urgentAnnouncements.length > 0 && (
                        <h3 className="font-bold text-xl mb-3 text-gray-800">{t('announcements.title')}</h3>
                      )}
                      <div className="space-y-3">
                        {normalAnnouncements.map((announcement) => (
                          <div
                            key={announcement.id}
                            className="bg-gray-50 border border-gray-200 rounded-lg p-4 md:p-6"
                          >
                            <div className="flex items-start justify-between mb-2">
                              <h4 className="font-bold text-lg md:text-xl text-gray-800">{announcement.title}</h4>
                              <span className="text-xs md:text-sm text-gray-500">{announcement.createdAt}</span>
                            </div>
                            <p className="text-gray-700 text-base md:text-lg whitespace-pre-wrap">{announcement.message}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="mt-6 text-center">
              <button
                onClick={() => setIsOpen(false)}
                className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-semibold transition-colors"
              >
                {t('common.close')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AnnouncementView;

