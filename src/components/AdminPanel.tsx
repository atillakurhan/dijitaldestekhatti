import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { UserCheck, UserX, Mail, Clock, Users, CheckCircle, RefreshCw, Shield, ShieldOff, Search, BarChart3 } from 'lucide-react';
import { Volunteer } from '../types';
import AdminDashboard from './AdminDashboard';

// API URL helper
const getApiUrl = () => {
  const envUrl = (import.meta as any).env?.VITE_API_URL;
  if (envUrl) {
    return envUrl.endsWith('/api') ? envUrl : `${envUrl}/api`;
  }
  const currentHost = window.location.hostname;
  if (currentHost === 'localhost' || currentHost === '127.0.0.1') {
    return 'http://localhost:3001/api';
  }
  return `http://${currentHost}:3001/api`;
};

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

  const loadPendingVolunteers = async () => {
    try {
      setIsLoading(true);
      const API_URL = getApiUrl();
      const response = await fetch(`${API_URL}/admin/pending-volunteers`, {
        credentials: 'include'
      });

      if (response.status === 403) {
        setMessage({ type: 'error', text: t('admin.adminRequired') });
        return;
      }

      if (!response.ok) {
        throw new Error(t('admin.applicationsLoadError'));
      }

      const data = await response.json();
      setPendingVolunteers(data);
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message || t('admin.applicationsLoadError') });
    } finally {
      setIsLoading(false);
    }
  };

  const loadAllVolunteers = async () => {
    try {
      setIsLoading(true);
      const API_URL = getApiUrl();
      const response = await fetch(`${API_URL}/admin/all-volunteers`, {
        credentials: 'include'
      });

      if (response.status === 403) {
        setMessage({ type: 'error', text: t('admin.adminRequired') });
        return;
      }

      if (!response.ok) {
        const contentType = response.headers.get('content-type');
        let error;
        try {
          if (contentType && contentType.includes('application/json')) {
            error = await response.json();
          } else {
            await response.text();
            throw new Error(t('admin.serverError', { status: response.status, statusText: response.statusText }));
          }
        } catch (parseError) {
          throw new Error(t('admin.serverError', { status: response.status, statusText: response.statusText }));
        }
        throw new Error(error?.error || t('admin.volunteersLoadError'));
      }

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error(t('admin.invalidResponseFormat'));
      }

      const data = await response.json();
      setAllVolunteers(data);
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message || t('admin.volunteersLoadError') });
    } finally {
      setIsLoading(false);
    }
  };

  const approveVolunteer = async (id: number) => {
    try {
      setProcessingId(id);
      setMessage(null);
      const API_URL = getApiUrl();
      const response = await fetch(`${API_URL}/admin/approve-volunteer/${id}`, {
        method: 'POST',
        credentials: 'include'
      });

      if (!response.ok) {
        const contentType = response.headers.get('content-type');
        let error;
        try {
          if (contentType && contentType.includes('application/json')) {
            error = await response.json();
          } else {
            await response.text();
            throw new Error(t('admin.serverError', { status: response.status, statusText: response.statusText }));
          }
        } catch (parseError) {
          throw new Error(`Sunucu hatası: ${response.status} ${response.statusText}`);
        }
        throw new Error(error.error || t('admin.approveFailed'));
      }

      const result = await response.json();
      setMessage({ 
        type: 'success', 
        text: result.emailSent 
          ? t('adminPanel.approvedEmailSent') 
          : t('adminPanel.approvedEmailNotSent') 
      });
      
      // Listeyi güncelle
      setPendingVolunteers(prev => prev.filter(v => v.id !== id));
      // Tüm gönüllüler listesini de güncelle
      if (activeTab === 'all') {
        loadAllVolunteers();
      }
      
      setTimeout(() => setMessage(null), 5000);
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message || t('admin.approveFailed') });
      setTimeout(() => setMessage(null), 5000);
    } finally {
      setProcessingId(null);
    }
  };

  const rejectVolunteer = async (id: number) => {
    if (!confirm(t('admin.rejectConfirm'))) {
      return;
    }

    try {
      setProcessingId(id);
      setMessage(null);
      const API_URL = getApiUrl();
      const fullUrl = `${API_URL}/admin/reject-volunteer/${id}`;
      console.log('Reject URL:', fullUrl);
      const response = await fetch(fullUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ reason: t('admin.rejectedByAdmin') }),
        credentials: 'include'
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || t('admin.rejectFailed'));
      }

      setMessage({ type: 'success', text: t('admin.rejected') });
      
      // Listeyi güncelle
      setPendingVolunteers(prev => prev.filter(v => v.id !== id));
      
      setTimeout(() => setMessage(null), 5000);
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message || t('admin.rejectFailed') });
      setTimeout(() => setMessage(null), 5000);
    } finally {
      setProcessingId(null);
    }
  };

  const toggleAdmin = async (id: number, currentIsAdmin: boolean) => {
    if (!confirm(currentIsAdmin ? t('admin.confirmRevokeAdmin') : t('admin.confirmGrantAdmin'))) {
      return;
    }

    try {
      setProcessingId(id);
      setMessage(null);
      const API_URL = getApiUrl();
      const fullUrl = `${API_URL}/admin/toggle-admin/${id}`;
      console.log('Toggle Admin Request URL:', fullUrl);
      console.log('Request body:', { isAdmin: !currentIsAdmin });
      
      const response = await fetch(fullUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ isAdmin: !currentIsAdmin }),
        credentials: 'include'
      });
      
      console.log('Response status:', response.status);
      console.log('Response URL:', response.url);

      // Response'un JSON olup olmadığını kontrol et
      const contentType = response.headers.get('content-type');
      
      if (!response.ok) {
        let error;
        try {
          if (contentType && contentType.includes('application/json')) {
            error = await response.json();
          } else {
            const text = await response.text();
            console.error('Non-JSON response:', text.substring(0, 200));
            throw new Error(t('admin.serverError', { status: response.status, statusText: response.statusText }));
          }
        } catch (parseError: any) {
          throw new Error(t('admin.serverError', { status: response.status, statusText: response.statusText }));
        }
        throw new Error(error?.error || t('admin.operationFailed'));
      }

      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text();
        console.error('Non-JSON success response:', text.substring(0, 200));
        throw new Error(t('admin.invalidResponseFormat'));
      }

      const result = await response.json();
      setMessage({ 
        type: 'success', 
        text: result.message || (currentIsAdmin ? t('admin.revoked') : t('admin.granted'))
      });
      
      // Listeyi güncelle
      setAllVolunteers(prev => prev.map(v => 
        v.id === id ? { ...v, isAdmin: !currentIsAdmin ? 1 : 0 } : v
      ));
      
      setTimeout(() => setMessage(null), 5000);
    } catch (error: any) {
      console.error('Admin toggle error:', error);
      setMessage({ 
        type: 'error', 
        text: error.message || t('admin.operationFailed') 
      });
      setTimeout(() => setMessage(null), 5000);
    } finally {
      setProcessingId(null);
    }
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
        <button
          onClick={() => {
            if (activeTab === 'pending') loadPendingVolunteers();
            else if (activeTab === 'all') loadAllVolunteers();
          }}
          className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors flex items-center gap-2 whitespace-nowrap"
        >
          <RefreshCw size={18} />
          {t('adminPanel.refresh')}
        </button>
      </div>

      {/* Tab Switcher */}
      <div className="flex gap-2 bg-gray-100 dark:bg-gray-700 p-1 rounded-lg">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex-1 py-3 rounded-lg font-semibold transition-all ${
            activeTab === 'dashboard'
              ? 'bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow-md'
              : 'text-gray-600 dark:text-gray-300'
          }`}
        >
          <BarChart3 size={18} className="inline mr-2" />
          Dashboard
        </button>
        <button
          onClick={() => setActiveTab('pending')}
          className={`flex-1 py-3 rounded-lg font-semibold transition-all ${
            activeTab === 'pending'
              ? 'bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow-md'
              : 'text-gray-600 dark:text-gray-300'
          }`}
        >
          <Clock size={18} className="inline mr-2" />
          {t('admin.pendingApplications')} ({pendingVolunteers.length})
        </button>
        <button
          onClick={() => setActiveTab('all')}
          className={`flex-1 py-3 rounded-lg font-semibold transition-all ${
            activeTab === 'all'
              ? 'bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow-md'
              : 'text-gray-600 dark:text-gray-300'
          }`}
        >
          <Users size={18} className="inline mr-2" />
          {t('adminPanel.allVolunteersCount', { count: allVolunteers.length })}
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
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 transition-colors w-full min-h-[400px] block">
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
                <div className="flex items-start justify-between">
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
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2 ml-4">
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
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 transition-colors w-full min-h-[400px] block">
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
                  <div className="flex items-start justify-between">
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
                            {volunteer.isAdmin && (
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
                      <div className="mt-3 flex items-center gap-4 text-xs text-gray-500 dark:text-gray-500">
                        {volunteer.createdAt && (
                          <>
                            <Clock size={14} />
                            {t('adminPanel.registered')} {formatDate(volunteer.createdAt)}
                          </>
                        )}
                        {volunteer.isActive && (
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
                              {skill}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2 ml-4">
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

