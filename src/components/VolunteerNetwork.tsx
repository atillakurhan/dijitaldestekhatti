import { useState } from 'react';
import { Users, Phone, Mail, X, User } from 'lucide-react';
import { Volunteer } from '../types';
import StatCard from './StatCard';

interface VolunteerNetworkProps {
  volunteers: Volunteer[];
  currentVolunteerId?: number;
}

const VolunteerNetwork = ({ volunteers, currentVolunteerId }: VolunteerNetworkProps) => {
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
        return 'Sahada';
      case 'busy':
        return 'Meşgul';
      default:
        return 'Çevrimdışı';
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
          title="Aktif Gönüllüler" 
          value={activeVolunteers.length.toString()} 
          icon={<Users />} 
          color="blue" 
        />
      </div>

      {/* Gönüllü Ağı Modal */}
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-[1000]">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-3xl w-full max-h-[90vh] overflow-y-auto relative z-[1001]">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-2">
                <Users size={28} className="text-blue-600" />
                Gönüllü Ağı
              </h2>
              <button
                onClick={() => {
                  setIsOpen(false);
                  setSelectedVolunteer(null);
                }}
                className="text-gray-500 hover:text-gray-700 transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            {selectedVolunteer ? (
              // Gönüllü Detayı
              <div className="space-y-4">
                <button
                  onClick={() => setSelectedVolunteer(null)}
                  className="text-blue-600 hover:text-blue-800 font-semibold mb-4"
                >
                  ← Geri Dön
                </button>
                <div className="bg-blue-50 rounded-lg p-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center text-white">
                      <User size={32} />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-gray-800">{selectedVolunteer.name}</h3>
                      <p className="text-gray-600">{selectedVolunteer.email}</p>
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
                        <Phone size={20} className="text-gray-600" />
                        <a 
                          href={`tel:${selectedVolunteer.phone}`}
                          className="text-blue-600 hover:text-blue-800 font-semibold"
                        >
                          {selectedVolunteer.phone}
                        </a>
                      </div>
                    )}
                    <div className="flex items-center gap-3">
                      <Mail size={20} className="text-gray-600" />
                      <a 
                        href={`mailto:${selectedVolunteer.email}`}
                        className="text-blue-600 hover:text-blue-800 font-semibold"
                      >
                        {selectedVolunteer.email}
                      </a>
                    </div>
                    {selectedVolunteer.lastActive && (
                      <div className="text-sm text-gray-600">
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
                  <div className="text-center py-12 text-gray-500">
                    <Users size={48} className="mx-auto mb-4 opacity-50" />
                    <p className="text-lg">Aktif gönüllü bulunmamaktadır.</p>
                  </div>
                ) : (
                  activeVolunteers.map((volunteer) => (
                    <div
                      key={volunteer.id}
                      onClick={() => setSelectedVolunteer(volunteer)}
                      className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow cursor-pointer"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white">
                            <User size={24} />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-bold text-lg text-gray-800">{volunteer.name}</h3>
                              {volunteer.availabilityStatus && (
                                <span className={`px-2 py-0.5 rounded-full text-xs font-semibold text-white ${getAvailabilityStatusColor(volunteer.availabilityStatus)}`}>
                                  {getAvailabilityStatusText(volunteer.availabilityStatus)}
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-gray-600">{volunteer.email}</p>
                            {volunteer.lastActive && (
                              <p className="text-xs text-gray-500">Son aktif: {volunteer.lastActive}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {volunteer.phone && (
                            <a
                              href={`tel:${volunteer.phone}`}
                              onClick={(e) => e.stopPropagation()}
                              className="p-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                            >
                              <Phone size={18} />
                            </a>
                          )}
                          <a
                            href={`mailto:${volunteer.email}`}
                            onClick={(e) => e.stopPropagation()}
                            className="p-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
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

