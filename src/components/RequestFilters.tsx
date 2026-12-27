import { useTranslation } from 'react-i18next';
import { Filter, X } from 'lucide-react';

const priorityKeyMap: Record<string, string> = { Yüksek: 'high', Orta: 'medium', Düşük: 'low' };

interface RequestFiltersProps {
  selectedType: string | null;
  selectedPriority: string | null;
  onTypeChange: (type: string | null) => void;
  onPriorityChange: (priority: string | null) => void;
}

// API uses Turkish type names; map to createRequest translation keys for display
const REQUEST_TYPE_KEYS: Record<string, string> = {
  'Teknik Yardım': 'type_technical',
  'Psikososyal Destek': 'type_psychosocial',
  'Gönüllü Yardımı': 'type_volunteer',
  'Randevu Yardımı': 'type_appointment',
  'Sağlık Desteği': 'type_health',
  'Acil Durum': 'type_emergency'
};

const REQUEST_TYPES = Object.keys(REQUEST_TYPE_KEYS) as string[];

const RequestFilters = ({ selectedType, selectedPriority, onTypeChange, onPriorityChange }: RequestFiltersProps) => {
  const { t } = useTranslation();
  const priorities = ['Yüksek', 'Orta', 'Düşük'];

  const clearFilters = () => {
    onTypeChange(null);
    onPriorityChange(null);
  };

  const hasActiveFilters = selectedType !== null || selectedPriority !== null;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 md:p-6 mb-6 transition-colors">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Filter size={20} className="text-gray-600 dark:text-gray-400" />
          <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">{t('requestFilters.filter')}</h3>
        </div>
        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="flex items-center gap-1 text-sm text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 font-semibold"
          >
            <X size={16} />
            {t('requestFilters.clearFilters')}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">{t('requestFilters.category')}</label>
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0 [&>button]:flex-shrink-0">
            <button
              onClick={() => onTypeChange(null)}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedType === null
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              {t('requestFilters.all')}
            </button>
            {REQUEST_TYPES.map((type) => (
              <button
                key={type}
                onClick={() => onTypeChange(type)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedType === type
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {t(`createRequest.${REQUEST_TYPE_KEYS[type] || type}`)}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">{t('requestFilters.priority')}</label>
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0 [&>button]:flex-shrink-0">
            <button
              onClick={() => onPriorityChange(null)}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedPriority === null
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              {t('requestFilters.all')}
            </button>
            {priorities.map((priority) => (
              <button
                key={priority}
                onClick={() => onPriorityChange(priority)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedPriority === priority
                    ? priority === 'Yüksek'
                      ? 'bg-red-500 text-white'
                      : priority === 'Orta'
                      ? 'bg-orange-500 text-white'
                      : 'bg-green-500 text-white'
                    : priority === 'Yüksek'
                    ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-900/50'
                    : priority === 'Orta'
                    ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 hover:bg-orange-200 dark:hover:bg-orange-900/50'
                    : 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 hover:bg-green-200 dark:hover:bg-green-900/50'
                }`}
              >
                {t(`priority.${priorityKeyMap[priority] || 'low'}`)}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RequestFilters;

