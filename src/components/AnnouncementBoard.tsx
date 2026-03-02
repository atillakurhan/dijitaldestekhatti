import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Megaphone, X, AlertCircle, Plus, Send, Trash2 } from 'lucide-react';
import { Announcement, Volunteer } from '../types';
import { getAnnouncements, saveAnnouncement, deleteAnnouncement } from '../utils/announcements';

interface AnnouncementBoardProps {
  announcements: Announcement[];
  setAnnouncements: React.Dispatch<React.SetStateAction<Announcement[]>>;
  currentVolunteer: Volunteer | null;
  volunteers: Volunteer[];
  allowAllVolunteers?: boolean; // Gönüllü sayfasında tüm gönüllülere izin ver
}

const AnnouncementBoard = ({ 
  announcements, 
  setAnnouncements, 
  currentVolunteer,
  volunteers,
  allowAllVolunteers = false
}: AnnouncementBoardProps) => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [newAnnouncement, setNewAnnouncement] = useState({
    title: '',
    message: '',
    priority: 'normal' as 'normal' | 'urgent'
  });

  // Yönetici kontrolü: allowAllVolunteers true ise tüm gönüllülere izin ver, değilse sadece admin'e
  const isAdmin = allowAllVolunteers 
    ? !!currentVolunteer 
    : (currentVolunteer?.email.includes('admin') || currentVolunteer?.id === 1);

  // Database'den duyuruları yükle
  useEffect(() => {
    const loadAnnouncements = async () => {
      try {
        const storedAnnouncements = await getAnnouncements();
        if (storedAnnouncements.length > 0 && announcements.length === 0) {
          setAnnouncements(storedAnnouncements);
        }
      } catch (error) {
        // Hata sessizce yok sayılıyor
      }
    };
    loadAnnouncements();
  }, []);

  // Duyurular değiştiğinde database'e kaydet
  useEffect(() => {
    if (announcements.length > 0) {
      // Announcements are saved individually, not as a batch
    }
  }, [announcements.length]);

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAnnouncement.title.trim() || !newAnnouncement.message.trim()) {
      return;
    }

    try {
      const announcement = await saveAnnouncement({
        title: newAnnouncement.title.trim(),
        message: newAnnouncement.message.trim(),
        createdBy: currentVolunteer?.id || 0,
        priority: newAnnouncement.priority
      });
      setAnnouncements([announcement, ...announcements]);
      setNewAnnouncement({ title: '', message: '', priority: 'normal' });
      setShowCreateForm(false);
    } catch (error) {
      alert(t('announcementBoard.createError'));
    }
  };

  const handleDeleteAnnouncement = async (id: number) => {
    try {
      await deleteAnnouncement(id);
      setAnnouncements(announcements.filter(a => a.id !== id));
      setDeleteConfirmId(null);
    } catch (error) {
      alert(t('announcementBoard.deleteError'));
    }
  };

  const urgentAnnouncements = announcements.filter(a => a.priority === 'urgent');
  const normalAnnouncements = announcements.filter(a => a.priority === 'normal');

  return (
    <>
      {/* Duyuru Panosu Butonu */}
      <div 
        onClick={() => setIsOpen(true)}
        className="cursor-pointer hover:opacity-80 transition-opacity"
      >
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 md:p-6 relative transition-colors">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 dark:text-gray-400 text-sm md:text-base mb-1 flex items-center gap-2">
                <Megaphone size={18} />
                {t('announcementBoard.board')}
              </p>
              <p className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-100">
                {announcements.length}
              </p>
              {urgentAnnouncements.length > 0 && (
                <p className="text-sm text-red-600 dark:text-red-400 font-semibold mt-1">
                  {t('announcementBoard.urgentCount', { count: urgentAnnouncements.length })}
                </p>
              )}
            </div>
            <div className="bg-orange-500 p-3 rounded-lg text-white">
              <Megaphone size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Duyuru Panosu Modal */}
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-[1000]">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 max-w-3xl w-full max-h-[90vh] overflow-y-auto relative z-[1001] transition-colors">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
                <Megaphone size={28} className="text-orange-600" />
                {t('announcementBoard.board')}
              </h2>
              <div className="flex items-center gap-2">
                {isAdmin && (
                  <button
                    onClick={() => setShowCreateForm(!showCreateForm)}
                    className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-semibold transition-colors flex items-center gap-2"
                  >
                    <Plus size={18} />
                    {t('announcementBoard.newAnnouncement')}
                  </button>
                )}
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
                >
                  <X size={24} />
                </button>
              </div>
            </div>

            {/* Yeni Duyuru Formu */}
            {showCreateForm && isAdmin && (
              <form onSubmit={handleCreateAnnouncement} className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 mb-6 transition-colors">
                <h3 className="font-bold text-lg mb-4 text-blue-800 dark:text-blue-300">{t('announcementBoard.createAnnouncement')}</h3>
                <div className="space-y-3">
                  <div>
                    <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2">{t('announcementBoard.titleLabel')}</label>
                    <input
                      type="text"
                      value={newAnnouncement.title}
                      onChange={(e) => setNewAnnouncement({ ...newAnnouncement, title: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder={t('announcementBoard.titlePlaceholder')}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2">{t('announcementBoard.messageLabel')}</label>
                    <textarea
                      value={newAnnouncement.message}
                      onChange={(e) => setNewAnnouncement({ ...newAnnouncement, message: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder={t('announcementBoard.messagePlaceholder')}
                      rows={4}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2">{t('createRequest.priority')}</label>
                    <select
                      value={newAnnouncement.priority}
                      onChange={(e) => setNewAnnouncement({ ...newAnnouncement, priority: e.target.value as 'normal' | 'urgent' })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="normal">{t('announcementBoard.normal')}</option>
                      <option value="urgent">{t('announcementBoard.urgent')}</option>
                    </select>
                  </div>
                  <div className="flex gap-3">
                    <button
                      type="submit"
                      className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
                    >
                      <Send size={18} />
                      {t('announcementBoard.sendAnnouncement')}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowCreateForm(false);
                        setNewAnnouncement({ title: '', message: '', priority: 'normal' });
                      }}
                      className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 py-2 rounded-lg font-semibold transition-colors"
                    >
                      {t('common.cancel')}
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* Duyurular Listesi */}
            <div className="space-y-4">
              {announcements.length === 0 ? (
                <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                  <Megaphone size={48} className="mx-auto mb-4 opacity-50" />
                  <p className="text-lg">{t('announcements.noAnnouncements')}</p>
                </div>
              ) : (
                <>
                  {/* Acil Duyurular */}
                  {urgentAnnouncements.length > 0 && (
                    <div>
                      <h3 className="font-bold text-lg mb-3 text-red-600 dark:text-red-400 flex items-center gap-2">
                        <AlertCircle size={20} />
                        {t('announcementBoard.urgentSection')}
                      </h3>
                      <div className="space-y-3">
                        {urgentAnnouncements.map((announcement) => (
                          <div
                            key={announcement.id}
                            className="bg-red-50 dark:bg-red-900/20 border-2 border-red-300 dark:border-red-600 rounded-lg p-4 relative transition-colors"
                          >
                            {isAdmin && (
                              <button
                                onClick={() => setDeleteConfirmId(announcement.id)}
                                className="absolute top-2 right-2 p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                                title={t('announcementBoard.deleteAnnouncement')}
                              >
                                <Trash2 size={18} />
                              </button>
                            )}
                            {deleteConfirmId === announcement.id && (
                              <div className="absolute inset-0 bg-white dark:bg-gray-800 bg-opacity-95 dark:bg-opacity-95 rounded-lg flex items-center justify-center z-10 p-4">
                                <div className="text-center">
                                  <p className="font-semibold mb-3 dark:text-gray-200">{t('announcementBoard.deleteConfirmMessage')}</p>
                                  <div className="flex gap-3">
                                    <button
                                      onClick={() => handleDeleteAnnouncement(announcement.id)}
                                      className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-semibold transition-colors"
                                    >
                                      {t('announcementBoard.deleteYes')}
                                    </button>
                                    <button
                                      onClick={() => setDeleteConfirmId(null)}
                                      className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg font-semibold transition-colors"
                                    >
                                      {t('common.cancel')}
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )}
                            <div className="flex items-start justify-between mb-2">
                              <h4 className="font-bold text-lg text-red-800 dark:text-red-200 pr-8">{announcement.title}</h4>
                              <span className="text-xs text-gray-500 dark:text-gray-400">{announcement.createdAt}</span>
                            </div>
                            <p className="text-gray-800 dark:text-gray-200 whitespace-pre-wrap">{announcement.message}</p>
                            <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
                              {t('announcementBoard.from')} {volunteers.find(v => v.id === announcement.createdBy)?.name || t('common.unknown')}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Normal Duyurular */}
                  {normalAnnouncements.length > 0 && (
                    <div>
                      {urgentAnnouncements.length > 0 && (
                        <h3 className="font-bold text-lg mb-3 text-gray-800 dark:text-gray-200">{t('announcementBoard.normalSection')}</h3>
                      )}
                      <div className="space-y-3">
                        {normalAnnouncements.map((announcement) => (
                          <div
                            key={announcement.id}
                            className="bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-lg p-4 relative transition-colors"
                          >
                            {isAdmin && (
                              <button
                                onClick={() => setDeleteConfirmId(announcement.id)}
                                className="absolute top-2 right-2 p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                                title={t('announcementBoard.deleteAnnouncement')}
                              >
                                <Trash2 size={18} />
                              </button>
                            )}
                            {deleteConfirmId === announcement.id && (
                              <div className="absolute inset-0 bg-white dark:bg-gray-800 bg-opacity-95 dark:bg-opacity-95 rounded-lg flex items-center justify-center z-10 p-4">
                                <div className="text-center">
                                  <p className="font-semibold mb-3 dark:text-gray-200">{t('announcementBoard.deleteConfirmMessage')}</p>
                                  <div className="flex gap-3">
                                    <button
                                      onClick={() => handleDeleteAnnouncement(announcement.id)}
                                      className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-semibold transition-colors"
                                    >
                                      {t('announcementBoard.deleteYes')}
                                    </button>
                                    <button
                                      onClick={() => setDeleteConfirmId(null)}
                                      className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg font-semibold transition-colors"
                                    >
                                      {t('common.cancel')}
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )}
                            <div className="flex items-start justify-between mb-2">
                              <h4 className="font-bold text-lg text-gray-800 dark:text-gray-200 pr-8">{announcement.title}</h4>
                              <span className="text-xs text-gray-500 dark:text-gray-400">{announcement.createdAt}</span>
                            </div>
                            <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{announcement.message}</p>
                            <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
                              {t('announcementBoard.from')} {volunteers.find(v => v.id === announcement.createdBy)?.name || t('common.unknown')}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AnnouncementBoard;

