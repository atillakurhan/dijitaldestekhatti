import React from 'react';
import { useTranslation } from 'react-i18next';
import { Clock, CheckCircle, AlertCircle, User } from 'lucide-react';
import { Request, Volunteer, Announcement } from '../types';
import StatCard from './StatCard';
import VolunteerNetwork from './VolunteerNetwork';
import AnnouncementBoard from './AnnouncementBoard';

const priorityKeyMap: Record<string, string> = { Yüksek: 'high', Orta: 'medium', Düşük: 'low' };
const requestTypeKeyMap: Record<string, string> = {
  'Teknik Yardım': 'type_technical',
  'Psikososyal Destek': 'type_psychosocial',
  'Gönüllü Yardımı': 'type_volunteer',
  'Randevu Yardımı': 'type_appointment',
  'Sağlık Desteği': 'type_health',
  'Acil Durum': 'type_emergency'
};

interface DashboardHomeProps {
  requests: Request[];
  volunteers: Volunteer[];
  currentVolunteerId?: number;
  announcements: Announcement[];
  setAnnouncements: React.Dispatch<React.SetStateAction<Announcement[]>>;
  currentVolunteer: Volunteer | null;
}

const DashboardHome = ({
  requests,
  volunteers,
  currentVolunteerId,
  announcements,
  setAnnouncements,
  currentVolunteer
}: DashboardHomeProps) => {
  const { t } = useTranslation();
  const pendingCount = requests.filter(r => r.status === 'pending').length;
  const inProgressCount = requests.filter(r => r.status === 'in_progress').length;
  const completedCount = requests.filter(r => r.status === 'accepted').length;

  const getPriorityLabel = (p: string) => t(`priority.${priorityKeyMap[p] || 'low'}`);
  const getRequestTypeLabel = (type: string) =>
    requestTypeKeyMap[type] ? t(`createRequest.${requestTypeKeyMap[type]}`) : type;

  return (
    <div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-8">
        <StatCard title={t('dashboard.pendingRequests')} value={pendingCount.toString()} icon={<Clock />} color="orange" />
        <StatCard title={t('dashboard.completed')} value={completedCount.toString()} icon={<CheckCircle />} color="green" />
        <VolunteerNetwork volunteers={volunteers} currentVolunteerId={currentVolunteerId} />
        <StatCard title={t('dashboard.inProgress')} value={inProgressCount.toString()} icon={<AlertCircle />} color="purple" />
      </div>

      <div className="mb-8">
        <AnnouncementBoard
          announcements={announcements}
          setAnnouncements={setAnnouncements}
          currentVolunteer={currentVolunteer}
          volunteers={volunteers}
          allowAllVolunteers={true}
        />
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 md:p-6 transition-colors">
        <h2 className="text-lg md:text-xl font-bold mb-4 dark:text-gray-100">{t('dashboard.recentActivity')}</h2>
        <div className="space-y-4">
          {requests.map((req: Request) => {
            const isUrgent = req.priority === 'Yüksek' || req.type === 'Acil Durum';
            return (
              <div
                key={req.id}
                className={`flex items-center justify-between p-4 rounded-lg transition-all ${
                  isUrgent
                    ? 'bg-red-50 dark:bg-red-900/20 border-2 border-red-400 dark:border-red-500 shadow-md'
                    : 'bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center text-white flex-shrink-0 ${isUrgent ? 'bg-red-600' : 'bg-blue-500'}`}>
                    <User size={20} className="md:w-6 md:h-6" />
                  </div>
                  <div>
                    <p className={`font-semibold text-sm md:text-base ${isUrgent ? 'text-red-900 dark:text-white' : 'text-gray-800 dark:text-gray-100'}`}>
                      {req.name}
                      {isUrgent && <span className="ml-2 text-red-600 text-xs">🚨 {t('dashboard.urgent')}</span>}
                    </p>
                    <p className={`text-xs md:text-sm ${isUrgent ? 'text-red-700 dark:text-gray-300' : 'text-gray-600 dark:text-gray-400'}`}>
                      {getRequestTypeLabel(req.type)} - {req.time}
                    </p>
                  </div>
                </div>
                <span className={`px-2 md:px-3 py-1 rounded-full text-xs md:text-sm font-semibold ${
                  req.priority === 'Yüksek' ? 'bg-red-600 text-white ring-2 ring-red-300' :
                  req.priority === 'Orta' ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300' :
                  'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                }`}>
                  {getPriorityLabel(req.priority)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;

