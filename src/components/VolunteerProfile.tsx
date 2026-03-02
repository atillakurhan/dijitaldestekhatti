import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { User, X, Save, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { Volunteer, Skill, AvailabilityStatus } from '../types';
import { volunteersApi } from '../utils/api';

interface VolunteerProfileProps {
  volunteer: Volunteer;
  onUpdate: (updatedVolunteer: Volunteer) => void;
  onClose: () => void;
}

const VolunteerProfile = ({ volunteer, onUpdate, onClose }: VolunteerProfileProps) => {
  const { t } = useTranslation();

  const getSkillLabel = (skill: Skill) => t(`volunteerProfile.skill_${skill}`);
  const availabilityKeys: Record<AvailabilityStatus, string> = {
    available: 'availabilityAvailable',
    busy: 'availabilityBusy',
    offline: 'availabilityOffline'
  };
  const getAvailabilityLabel = (status: AvailabilityStatus) =>
    t(`volunteerProfile.${availabilityKeys[status]}`);
  const [skills, setSkills] = useState<Skill[]>(volunteer.skills || []);
  const [availabilityStatus, setAvailabilityStatus] = useState<AvailabilityStatus>(
    volunteer.availabilityStatus || 'offline'
  );
  const [isSaving, setIsSaving] = useState(false);

  const handleSkillToggle = (skill: Skill) => {
    setSkills(prev => 
      prev.includes(skill) 
        ? prev.filter(s => s !== skill)
        : [...prev, skill]
    );
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const updated = await volunteersApi.update(volunteer.id, {
        skills,
        availabilityStatus
      });
      onUpdate(updated);
      onClose();
    } catch (error) {
      alert(t('volunteerProfile.saveError'));
    } finally {
      setIsSaving(false);
    }
  };

  const getStatusIcon = (status: AvailabilityStatus) => {
    switch (status) {
      case 'available':
        return <CheckCircle size={18} className="text-green-600 dark:text-green-400" />;
      case 'busy':
        return <Clock size={18} className="text-orange-600 dark:text-orange-400" />;
      case 'offline':
        return <AlertCircle size={18} className="text-gray-600 dark:text-gray-400" />;
    }
  };

  const getStatusColor = (status: AvailabilityStatus) => {
    switch (status) {
      case 'available':
        return 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 border-green-300 dark:border-green-600';
      case 'busy':
        return 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 border-orange-300 dark:border-orange-600';
      case 'offline':
        return 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-[1000]">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto relative z-[1001] transition-colors">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
            <User size={28} className="text-blue-600 dark:text-blue-400" />
            {t('volunteerProfile.title')}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <div className="space-y-6">
          {/* Gönüllü Bilgileri */}
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 transition-colors">
            <h3 className="font-bold text-lg mb-2 text-blue-800 dark:text-blue-300">{volunteer.name}</h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm">{volunteer.email}</p>
            {volunteer.phone && (
              <p className="text-gray-600 dark:text-gray-400 text-sm">{volunteer.phone}</p>
            )}
          </div>

          {/* Müsaitlik Durumu */}
          <div>
            <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-3">
              {t('volunteerProfile.availabilityStatus')}
            </label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {(['available', 'busy', 'offline'] as AvailabilityStatus[]).map((status) => (
                <button
                  key={status}
                  onClick={() => setAvailabilityStatus(status)}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    availabilityStatus === status
                      ? getStatusColor(status) + ' ring-2 ring-offset-2 dark:ring-offset-gray-800'
                      : 'bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                  }`}
                >
                  <div className="flex items-center gap-2 justify-center mb-2">
                    {getStatusIcon(status)}
                    <span className="font-semibold dark:text-gray-200">{getAvailabilityLabel(status)}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Yetkinlikler */}
          <div>
            <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-3">
              {t('volunteerProfile.skills')}
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {(['first_aid', 'psychology', 'technical_repair', 'cooking', 'shopping', 'transportation', 'companionship', 'other'] as Skill[]).map((skill) => (
                <label
                  key={skill}
                  className={`flex items-center gap-2 p-3 rounded-lg border-2 cursor-pointer transition-all ${
                    skills.includes(skill)
                      ? 'bg-blue-50 dark:bg-blue-900/30 border-blue-300 dark:border-blue-600 text-blue-700 dark:text-blue-300'
                      : 'bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={skills.includes(skill)}
                    onChange={() => handleSkillToggle(skill)}
                    className="w-4 h-4 text-blue-600 dark:text-blue-400 rounded focus:ring-blue-500 dark:focus:ring-blue-400"
                  />
                  <span className="text-sm font-medium dark:text-gray-200">{getSkillLabel(skill)}</span>
                </label>
              ))}
            </div>
            {skills.length === 0 && (
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                {t('volunteerProfile.selectAtLeastOneSkill')}
              </p>
            )}
          </div>

          {/* Butonlar */}
          <div className="flex gap-3 pt-4 border-t dark:border-gray-700">
            <button
              onClick={handleSave}
              disabled={isSaving || skills.length === 0}
              className="flex-1 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 dark:disabled:bg-gray-600 disabled:cursor-not-allowed text-white py-3 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
            >
              <Save size={18} />
              {isSaving ? t('common.saving') : t('common.save')}
            </button>
            <button
              onClick={onClose}
              className="px-6 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 py-3 rounded-lg font-semibold transition-colors"
            >
              {t('common.cancel')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VolunteerProfile;

