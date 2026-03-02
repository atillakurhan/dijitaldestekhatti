import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Users, Phone, Mail, X, User } from 'lucide-react';
import { Volunteer } from '../types';
import StatCard from './StatCard';

interface VolunteerNetworkProps {
  volunteers: Volunteer[];
  currentVolunteerId?: number;
}

const VolunteerNetwork = ({ volunteers, currentVolunteerId: _currentVolunteerId }: VolunteerNetworkProps) => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedVolunteer, setSelectedVolunteer] = useState<Volunteer | null>(null);

  // Aktif gönüllüleri filtrele (son 24 saat içinde aktif olanlar)
  const activeVolunteers = volunteers.filter(v => 
    v.isActive !== false
  );

  const getAvailabilityStatusColor = (status?: string) => {
    switch (status) {
      case 'available':
        return 'bg-green-500';
      case 'busy':
        return 'bg-orange-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getAvailabilityStatusText = (status?: string) => {
    switch (status) {
      case 'available':
        return t('volunteer.statusAvailable');
      case 'busy':
        return t('volunteer.statusBusy');
      default:
        return t('volunteer.statusOffline');
    }
  };

  return (
    <>
      {/* Aktif Gönüllüler Butonu */}
      <div 
        onClick={() => setIsOpen(true)}
        className="cursor-pointer hover:opacity-80 transition-opacity"
      >
        <StatCard 
          title={t('volunteerNetwork.activeVolunteers')} 
          value={activeVolunteers.length.toString()} 
          icon={<Users />} 
          color="blue" 
        />
      </div>

      {/* Gönüllü Ağı Modal */}
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-[1000]">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 max-w-3xl w-full max-h-[90vh] overflow-y-auto relative z-[1001] transition-colors">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2 transition-colors">
                <Users size={28} className="text-blue-600 dark:text-blue-400" />
                {t('volunteerNetwork.title')}
              </h2>
              <button
                onClick={() => {
                  setIsOpen(false);
                  setSelectedVolunteer(null);
                }}
                className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            {selectedVolunteer ? (
              // Gönüllü Detayı
              <div className="space-y-4">
                <button
                  onClick={() => setSelectedVolunteer(null)}
                  className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-semibold mb-4 transition-colors"
                >
                  ← {t('volunteerNetwork.back')}
                </button>
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-6 transition-colors">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-16 h-16 bg-blue-500 dark:bg-blue-600 rounded-full flex items-center justify-center text-white">
                      <User size={32} />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100 transition-colors">{selectedVolunteer.name}</h3>
                      <p className="text-gray-600 dark:text-gray-400 transition-colors">{selectedVolunteer.email}</p>
                      {selectedVolunteer.availabilityStatus && (
                        <span className={`inline-block mt-2 px-3 py-1 rounded-full text-sm font-semibold text-white ${getAvailabilityStatusColor(selectedVolunteer.availabilityStatus)}`}>
                          {getAvailabilityStatusText(selectedVolunteer.availabilityStatus)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="space-y-3">
                    {selectedVolunteer.phone && (
                      <div className="flex items-center gap-3">
                        <Phone size={20} className="text-gray-600 dark:text-gray-400 transition-colors" />
                        <a 
                          href={`tel:${selectedVolunteer.phone}`}
                          className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-semibold transition-colors"
                        >
                          {selectedVolunteer.phone}
                        </a>
                      </div>
                    )}
                    <div className="flex items-center gap-3">
                      <Mail size={20} className="text-gray-600 dark:text-gray-400 transition-colors" />
                      <a 
                        href={`mailto:${selectedVolunteer.email}`}
                        className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-semibold transition-colors"
                      >
                        {selectedVolunteer.email}
                      </a>
                    </div>
                    {selectedVolunteer.lastActive && (
                      <div className="text-sm text-gray-600 dark:text-gray-400 transition-colors">
                        Son Aktif: {selectedVolunteer.lastActive}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              // Gönüllü Listesi
              <div className="space-y-3">
                {activeVolunteers.length === 0 ? (
                  <div className="text-center py-12 text-gray-500 dark:text-gray-400 transition-colors">
                    <Users size={48} className="mx-auto mb-4 opacity-50" />
                    <p className="text-lg">Aktif gönüllü bulunmamaktadır.</p>
                  </div>
                ) : (
                  activeVolunteers.map((volunteer) => (
                    <div
                      key={volunteer.id}
                      onClick={() => setSelectedVolunteer(volunteer)}
                      className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-lg dark:hover:bg-gray-700/50 transition-all cursor-pointer bg-white dark:bg-gray-800/50"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-blue-500 dark:bg-blue-600 rounded-full flex items-center justify-center text-white">
                            <User size={24} />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-bold text-lg text-gray-800 dark:text-gray-100 transition-colors">{volunteer.name}</h3>
                              {volunteer.availabilityStatus && (
                                <span className={`px-2 py-0.5 rounded-full text-xs font-semibold text-white ${getAvailabilityStatusColor(volunteer.availabilityStatus)}`}>
                                  {getAvailabilityStatusText(volunteer.availabilityStatus)}
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-400 transition-colors">{volunteer.email}</p>
                            {volunteer.lastActive && (
                              <p className="text-xs text-gray-500 dark:text-gray-500 transition-colors">Son aktif: {volunteer.lastActive}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {volunteer.phone && (
                            <a
                              href={`tel:${volunteer.phone}`}
                              onClick={(e) => e.stopPropagation()}
                              className="p-2 bg-green-500 dark:bg-green-600 text-white rounded-lg hover:bg-green-600 dark:hover:bg-green-700 transition-colors"
                            >
                              <Phone size={18} />
                            </a>
                          )}
                          <a
                            href={`mailto:${volunteer.email}`}
                            onClick={(e) => e.stopPropagation()}
                            className="p-2 bg-blue-500 dark:bg-blue-600 text-white rounded-lg hover:bg-blue-600 dark:hover:bg-blue-700 transition-colors"
                          >
                            <Mail size={18} />
                          </a>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default VolunteerNetwork;

