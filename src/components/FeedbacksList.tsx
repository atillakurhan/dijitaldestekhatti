import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { MessageSquare, Star, Trash2, User, Phone } from 'lucide-react';
import { Feedback, getFeedbacks, deleteFeedback } from '../utils/feedbacks';

interface FeedbacksListProps {
  isAdmin?: boolean;
}

const FeedbacksList = ({ isAdmin = false }: FeedbacksListProps) => {
  const { t } = useTranslation();
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  useEffect(() => {
    loadFeedbacks();
  }, []);

  const loadFeedbacks = async () => {
    try {
      setLoading(true);
      const data = await getFeedbacks();
      setFeedbacks(data);
    } catch (error) {
      console.error('Geri bildirimler yüklenemedi:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteFeedback(id);
      setFeedbacks(feedbacks.filter(f => f.id !== id));
      setDeleteConfirmId(null);
    } catch (error) {
      alert(t('feedbacksList.deleteError'));
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 md:p-6 transition-colors">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl md:text-2xl font-bold dark:text-gray-100 flex items-center gap-2">
          <MessageSquare size={24} className="text-blue-600 dark:text-blue-400" />
          {t('feedbacksList.title')}
        </h2>
        <button
          onClick={loadFeedbacks}
          className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
        >
          {t('feedbacksList.refresh')}
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          <p>{t('common.loading')}</p>
        </div>
      ) : feedbacks.length === 0 ? (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          <MessageSquare size={48} className="mx-auto mb-4 opacity-50" />
          <p className="text-lg">{t('feedbacksList.noFeedbacks')}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {feedbacks.map((feedback) => (
            <div
              key={feedback.id}
              className="bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-lg p-4 relative transition-colors"
            >
              {isAdmin && (
                <button
                  onClick={() => setDeleteConfirmId(feedback.id)}
                  className="absolute top-2 right-2 p-2 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                  title={t('feedbacksList.deleteConfirm')}
                >
                  <Trash2 size={18} />
                </button>
              )}
              
              {deleteConfirmId === feedback.id && (
                <div className="absolute inset-0 bg-white dark:bg-gray-800 bg-opacity-95 dark:bg-opacity-95 rounded-lg flex items-center justify-center z-10 p-4">
                  <div className="text-center">
                    <p className="font-semibold mb-3 dark:text-gray-200">{t('feedbacksList.deleteConfirmMessage')}</p>
                    <div className="flex gap-3">
                      <button
                        onClick={() => handleDelete(feedback.id!)}
                        className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-semibold transition-colors"
                      >
                        {t('feedbacksList.deleteYes')}
                      </button>
                      <button
                        onClick={() => setDeleteConfirmId(null)}
                        className="px-4 py-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-lg font-semibold transition-colors"
                      >
                        {t('common.cancel')}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div className="pr-8">
                {/* Kullanıcı Bilgileri */}
                {(feedback.name || feedback.phone) && (
                  <div className="flex items-center gap-4 mb-3 flex-wrap">
                    {feedback.name && (
                      <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                        <User size={16} />
                        <span className="font-semibold">{feedback.name}</span>
                      </div>
                    )}
                    {feedback.phone && (
                      <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                        <Phone size={16} />
                        <span>{feedback.phone}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Değerlendirme */}
                {feedback.rating && (
                  <div className="flex items-center gap-1 mb-3">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={18}
                        className={star <= feedback.rating! ? 'text-yellow-400 fill-current' : 'text-gray-300 dark:text-gray-600'}
                      />
                    ))}
                  </div>
                )}

                {/* Mesaj */}
                <p className="text-gray-800 dark:text-gray-200 whitespace-pre-wrap mb-3">
                  {feedback.message}
                </p>

                {/* Tarih */}
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {formatDate(feedback.createdAt)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FeedbacksList;

