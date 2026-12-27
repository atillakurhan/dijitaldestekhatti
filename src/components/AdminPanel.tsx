import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { UserCheck, UserX, Mail, Clock, Users, CheckCircle, RefreshCw, Shield, ShieldOff, Search, BarChart3 } from 'lucide-react';
import { Volunteer } from '../types';
import { adminApi } from '../utils/api';
import AdminDashboard from './AdminDashboard';

interface PendingVolunteer extends Volunteer {
  createdAt: string;
}

interface AllVolunteer extends Volunteer {
  createdAt?: string;
  approvedAt?: string;
  approvedBy?: number;
}

const AdminPanel = () => {
  const { t, i18n } = useTranslation();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'pending' | 'all'>('dashboard');
  const [pendingVolunteers, setPendingVolunteers] = useState<PendingVolunteer[]>([]);
  const [allVolunteers, setAllVolunteers] = useState<AllVolunteer[]>([]);
  const [isLoading, setIsLoading] = useState(false); // Dashboard için false başlat
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (activeTab === 'pending') {
      loadPendingVolunteers();
    } else if (activeTab === 'all') {
      loadAllVolunteers();
    } else {
      // Dashboard sekmesi için loading'i false yap
      setIsLoading(false);
    }
  }, [activeTab]);

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  };

  const loadPendingVolunteers = async () => {
    try {
      setIsLoading(true);
      setPendingVolunteers(await adminApi.pendingVolunteers() as PendingVolunteer[]);
    } catch (error: any) {
      showMessage('error', error.message || t('admin.applicationsLoadError'));
    } finally {
      setIsLoading(false);
    }
  };

  const loadAllVolunteers = async () => {
    try {
      setIsLoading(true);
      setAllVolunteers(await adminApi.allVolunteers());
    } catch (error: any) {
      showMessage('error', error.message || t('admin.volunteersLoadError'));
    } finally {
      setIsLoading(false);
    }
  };

  // Ortak akış: düğmeyi kilitle, işlemi yap, sonucu göster
  const run = async (id: number, action: () => Promise<string>, fallback: string) => {
    setProcessingId(id);
    setMessage(null);
    try {
      showMessage('success', await action());
    } catch (error: any) {
      showMessage('error', error.message || fallback);
    } finally {
      setProcessingId(null);
    }
  };

  const approveVolunteer = (id: number) => run(id, async () => {
    const result = await adminApi.approve(id);
    setPendingVolunteers(prev => prev.filter(v => v.id !== id));
    if (activeTab === 'all') loadAllVolunteers();
    return result.emailSent ? t('adminPanel.approvedEmailSent') : t('adminPanel.approvedEmailNotSent');
  }, t('admin.approveFailed'));

  const rejectVolunteer = (id: number) => {
    if (!confirm(t('admin.rejectConfirm'))) return;
    run(id, async () => {
      await adminApi.reject(id, t('admin.rejectedByAdmin'));
      setPendingVolunteers(prev => prev.filter(v => v.id !== id));
      return t('admin.rejected');
    }, t('admin.rejectFailed'));
  };

  const toggleAdmin = (id: number, currentIsAdmin: boolean) => {
    if (!confirm(currentIsAdmin ? t('admin.confirmRevokeAdmin') : t('admin.confirmGrantAdmin'))) return;
    run(id, async () => {
      await adminApi.setAdmin(id, !currentIsAdmin);
      setAllVolunteers(prev => prev.map(v => (v.id === id ? { ...v, isAdmin: currentIsAdmin ? 0 : 1 } : v)));
      return currentIsAdmin ? t('admin.revoked') : t('admin.granted');
    }, t('admin.operationFailed'));
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return t('common.unknown');
    const date = new Date(dateString);
    const locale = i18n.language === 'en' ? 'en-US' : 'tr-TR';
    return date.toLocaleDateString(locale, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const filteredVolunteers = allVolunteers.filter(v => 
    v.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Sadece pending veya all sekmeleri için loading göster
  if (isLoading && (activeTab === 'pending' || activeTab === 'all')) {
    return (
      <div className="flex items-center justify-center h-64 w-full">
        <div className="text-gray-500 dark:text-gray-400">{t('common.loading')}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6 w-full relative z-0 block">
      <div className="flex items-center justify-between flex-wrap gap-4 mb-6">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-100">
            {t('adminPanel.adminPanelTitle')}
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            {t('adminPanel.manageVolunteers')}
          </p>
        </div>
        {activeTab !== 'dashboard' && <button
          onClick={() => {
            if (activeTab === 'pending') loadPendingVolunteers();
            else if (activeTab === 'all') loadAllVolunteers();
          }}
          className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors flex items-center gap-2 whitespace-nowrap"
        >
          <RefreshCw size={18} />
          {t('adminPanel.refresh')}
        </button>}
      </div>

      {/* Tab Switcher */}
      <div className="flex gap-1 sm:gap-2 bg-gray-100 dark:bg-gray-700 p-1 rounded-lg">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-1 flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 px-1 py-2.5 sm:py-3 rounded-lg text-sm sm:text-base font-semibold transition-all ${
            activeTab === 'dashboard'
              ? 'bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow-md'
              : 'text-gray-600 dark:text-gray-300'
          }`}
        >
          <BarChart3 size={18} />
          {t('adminPanel.overview')}
        </button>
        <button
          onClick={() => setActiveTab('pending')}
          className={`flex flex-1 flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 px-1 py-2.5 sm:py-3 rounded-lg text-sm sm:text-base font-semibold transition-all ${
            activeTab === 'pending'
              ? 'bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow-md'
              : 'text-gray-600 dark:text-gray-300'
          }`}
        >
          <Clock size={18} />
          {t('admin.pendingApplications')}
        </button>
        <button
          onClick={() => setActiveTab('all')}
          className={`flex flex-1 flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 px-1 py-2.5 sm:py-3 rounded-lg text-sm sm:text-base font-semibold transition-all ${
            activeTab === 'all'
              ? 'bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow-md'
              : 'text-gray-600 dark:text-gray-300'
          }`}
        >
          <Users size={18} />
          {t('adminPanel.allVolunteers')}
        </button>
      </div>

      {/* Mesaj */}
      {message && (
        <div className={`p-4 rounded-lg ${
          message.type === 'success' 
            ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 border border-green-400 dark:border-green-700' 
            : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 border border-red-400 dark:border-red-700'
        }`}>
          {message.text}
        </div>
      )}

      {/* Dashboard */}
      {activeTab === 'dashboard' && (
        <AdminDashboard />
      )}

      {/* Bekleyen Başvurular */}
      {activeTab === 'pending' && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 sm:p-6 transition-colors w-full min-h-[400px] block">
          <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">
            {t('adminPanel.pendingTitle')}
          </h3>

        {pendingVolunteers.length === 0 ? (
          <div className="text-center py-12">
            <CheckCircle size={48} className="mx-auto mb-4 text-green-500 opacity-50" />
            <p className="text-gray-500 dark:text-gray-400 text-lg">
              {t('adminPanel.noPending')}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {pendingVolunteers.map((volunteer) => (
              <div
                key={volunteer.id}
                className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-lg transition-all bg-white dark:bg-gray-800"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white">
                        <Users size={24} />
                      </div>
                      <div>
                        <h4 className="font-bold text-lg text-gray-800 dark:text-gray-100">
                          {volunteer.name}
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
                          <Mail size={14} />
                          {volunteer.email}
                        </p>
                        {volunteer.phone && (
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            📞 {volunteer.phone}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="mt-3 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-500">
                      <Clock size={14} />
                      {t('adminPanel.applicationDate')} {formatDate(volunteer.createdAt)}
                    </div>
                    {volunteer.skills && volunteer.skills.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {volunteer.skills.map((skill, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded text-xs"
                          >
                            {t(`volunteerProfile.skill_${skill}`)}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2 sm:ml-4 [&>button]:flex-1 [&>button]:justify-center sm:[&>button]:flex-none">
                    <button
                      onClick={() => approveVolunteer(volunteer.id)}
                      disabled={processingId === volunteer.id}
                      className="px-4 py-2 bg-green-500 hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors flex items-center gap-2"
                    >
                      <UserCheck size={18} />
                      {t('admin.approve')}
                    </button>
                    <button
                      onClick={() => rejectVolunteer(volunteer.id)}
                      disabled={processingId === volunteer.id}
                      className="px-4 py-2 bg-red-500 hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors flex items-center gap-2"
                    >
                      <UserX size={18} />
                      {t('admin.reject')}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        </div>
      )}

      {/* Tüm Gönüllüler */}
      {activeTab === 'all' && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 sm:p-6 transition-colors w-full min-h-[400px] block">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-4">
            <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">
              {t('adminPanel.allVolunteersTitle')}
            </h3>
            <div className="relative flex-1 max-w-md">
              <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder={t('adminPanel.searchPlaceholder')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {filteredVolunteers.length === 0 ? (
            <div className="text-center py-12">
              <Users size={48} className="mx-auto mb-4 text-gray-400 opacity-50" />
              <p className="text-gray-500 dark:text-gray-400 text-lg">
                {searchTerm ? t('adminPanel.searchNoResults') : t('adminPanel.noVolunteers')}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredVolunteers.map((volunteer) => (
                <div
                  key={volunteer.id}
                  className={`border rounded-lg p-4 hover:shadow-lg transition-all ${
                    volunteer.isAdmin 
                      ? 'border-purple-300 dark:border-purple-700 bg-purple-50 dark:bg-purple-900/20' 
                      : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
                  }`}
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white ${
                          volunteer.isAdmin ? 'bg-purple-500' : 'bg-blue-500'
                        }`}>
                          {volunteer.isAdmin ? <Shield size={24} /> : <Users size={24} />}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-lg text-gray-800 dark:text-gray-100">
                              {volunteer.name}
                            </h4>
                            {Boolean(volunteer.isAdmin) && (
                              <span className="px-2 py-1 bg-purple-500 text-white rounded text-xs font-semibold">
                                Admin
                              </span>
                            )}
                            {volunteer.isApproved === 0 && (
                              <span className="px-2 py-1 bg-orange-500 text-white rounded text-xs font-semibold">
                                {t('volunteer.pending')}
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
                            <Mail size={14} />
                            {volunteer.email}
                          </p>
                          {volunteer.phone && (
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              📞 {volunteer.phone}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500 dark:text-gray-500">
                        {volunteer.createdAt && (
                          <>
                            <Clock size={14} />
                            {t('adminPanel.registered')} {formatDate(volunteer.createdAt)}
                          </>
                        )}
                        {Boolean(volunteer.isActive) && (
                          <span className="text-green-600 dark:text-green-400">
                            ● {t('volunteer.active')}
                          </span>
                        )}
                        {volunteer.availabilityStatus && (
                          <span className={`${
                            volunteer.availabilityStatus === 'available' ? 'text-green-600' :
                            volunteer.availabilityStatus === 'busy' ? 'text-orange-600' :
                            'text-gray-600'
                          }`}>
                            {volunteer.availabilityStatus === 'available' ? t('volunteer.statusAvailable') :
                             volunteer.availabilityStatus === 'busy' ? t('volunteer.statusBusy') :
                             t('volunteer.statusOffline')}
                          </span>
                        )}
                      </div>
                      {volunteer.skills && volunteer.skills.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {volunteer.skills.map((skill, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded text-xs"
                            >
                              {t(`volunteerProfile.skill_${skill}`)}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2 sm:ml-4 [&>button]:flex-1 [&>button]:justify-center sm:[&>button]:flex-none">
                      {volunteer.isAdmin ? (
                        <button
                          onClick={() => toggleAdmin(volunteer.id, true)}
                          disabled={processingId === volunteer.id}
                          className="px-4 py-2 bg-red-500 hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors flex items-center gap-2"
                          title={t('admin.revokeTitle')}
                        >
                          <ShieldOff size={18} />
                          {t('admin.revokeAdminButton')}
                        </button>
                      ) : (
                        <button
                          onClick={() => toggleAdmin(volunteer.id, false)}
                          disabled={processingId === volunteer.id}
                          className="px-4 py-2 bg-purple-500 hover:bg-purple-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors flex items-center gap-2"
                          title={t('admin.grantTitle')}
                        >
                          <Shield size={18} />
                          {t('admin.grantAdminButton')}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminPanel;

