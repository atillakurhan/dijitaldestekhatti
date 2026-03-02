import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MessageSquare, Star, X, Send } from 'lucide-react';
import { createFeedback } from '../utils/feedbacks';

interface FeedbackFormProps {
  onClose: () => void;
  onSuccess?: () => void;
}

const FeedbackForm = ({ onClose, onSuccess }: FeedbackFormProps) => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    message: '',
    rating: 0
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.message.trim()) {
      setError(t('feedback.pleaseWriteFeedback'));
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      await createFeedback({
        name: formData.name.trim() || undefined,
        phone: formData.phone.trim() || undefined,
        message: formData.message.trim(),
        rating: formData.rating > 0 ? formData.rating : undefined
      });
      
      if (onSuccess) {
        onSuccess();
      }
      onClose();
    } catch (err: any) {
      setError(err.message || t('feedback.sendError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-[1000]">
      <div className="bg-white rounded-lg shadow-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto relative z-[1001]">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-2">
            <MessageSquare size={28} className="text-blue-600" />
            {t('feedback.sendFeedback')}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-300 rounded-lg p-3">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          {/* İsim (Opsiyonel) */}
          <div>
            <label className="block text-gray-700 font-semibold mb-2">
              {t('feedback.nameOptional')}
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder={t('feedback.namePlaceholder')}
            />
          </div>

          {/* Telefon (Opsiyonel) */}
          <div>
            <label className="block text-gray-700 font-semibold mb-2">
              {t('feedback.phoneOptional')}
            </label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder={t('feedback.phonePlaceholder')}
            />
          </div>

          {/* Değerlendirme */}
          <div>
            <label className="block text-gray-700 font-semibold mb-2 flex items-center gap-2">
              <Star size={18} />
              {t('feedback.ratingOptional')}
            </label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((rating) => (
                <button
                  key={rating}
                  type="button"
                  onClick={() => setFormData({ ...formData, rating: formData.rating === rating ? 0 : rating })}
                  className={`p-2 rounded-lg transition-colors ${
                    formData.rating >= rating
                      ? 'bg-yellow-400 text-yellow-900'
                      : 'bg-gray-200 text-gray-400 hover:bg-gray-300'
                  }`}
                >
                  <Star size={24} fill={formData.rating >= rating ? 'currentColor' : 'none'} />
                </button>
              ))}
            </div>
          </div>

          {/* Mesaj */}
          <div>
            <label className="block text-gray-700 font-semibold mb-2">
              {t('feedback.yourFeedback')} <span className="text-red-500">*</span>
            </label>
            <textarea
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder={t('feedback.messagePlaceholder')}
              rows={6}
              required
            />
          </div>

          {/* Butonlar */}
          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-blue-500 hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white py-3 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
            >
              <Send size={18} />
              {isSubmitting ? t('feedback.sending') : t('feedback.send')}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 bg-gray-200 hover:bg-gray-300 text-gray-700 py-3 rounded-lg font-semibold transition-colors"
            >
              {t('common.cancel')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FeedbackForm;

