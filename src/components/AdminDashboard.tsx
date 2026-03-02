import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import {
  Users,
  FileText,
  CheckCircle,
  Clock,
  AlertCircle,
  RefreshCw,
  Award
} from 'lucide-react';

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

interface DashboardStats {
  period: string;
  summary: {
    totalRequests: number;
    pendingRequests: number;
    completedRequests: number;
    inProgressRequests: number;
    highPriorityRequests: number;
  };
  requests: {
    byStatus: Array<{ name: string; value: number }>;
    byType: Array<{ name: string; value: number }>;
    byPriority: Array<{ name: string; value: number }>;
    daily: Array<{ date: string; count: number }>;
    byCity: Array<{ name: string; value: number }>;
  };
  volunteers: {
    total: number;
    active: number;
    pending: number;
    byStatus: Array<{ name: string; value: number }>;
    topPerformers: Array<{
      id: number;
      name: string;
      email: string;
      totalRequests: number;
      completedRequests: number;
    }>;
  };
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

const AdminDashboard = () => {
  const { t } = useTranslation();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<'day' | 'week' | 'month'>('month');
  const [error, setError] = useState<string | null>(null);

  const loadStats = async () => {
    try {
      setLoading(true);
      setError(null);
      const API_URL = getApiUrl();
      const response = await fetch(`${API_URL}/admin/stats?period=${period}`, {
        credentials: 'include'
      });

      if (response.status === 403) {
        setError(t('admin.adminRequired'));
        return;
      }

      if (!response.ok) {
        throw new Error(t('adminDashboard.loadError'));
      }

      const data = await response.json();
      setStats(data);
    } catch (err: any) {
      setError(err.message || t('adminDashboard.loadError'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, [period]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500 dark:text-gray-400">{t('common.loading')}</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300">
        {error}
      </div>
    );
  }

  if (!stats) {
    return null;
  }

  const periodLabel = period === 'day' ? t('adminDashboard.periodDay') : period === 'week' ? t('adminDashboard.periodWeek') : t('adminDashboard.periodMonth');

  return (
    <div className="space-y-6 w-full">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-100">
            {t('adminDashboard.title')}
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            {t('adminDashboard.subtitle')}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value as 'day' | 'week' | 'month')}
            className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300"
          >
            <option value="day">{t('adminDashboard.periodDay')}</option>
            <option value="week">{t('adminDashboard.periodWeek')}</option>
            <option value="month">{t('adminDashboard.periodMonth')}</option>
          </select>
          <button
            onClick={loadStats}
            className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors flex items-center gap-2"
          >
            <RefreshCw size={18} />
            {t('adminDashboard.refresh')}
          </button>
        </div>
      </div>

      {/* Özet Kartlar */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 transition-colors">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">{t('adminDashboard.totalRequests')}</p>
              <p className="text-3xl font-bold text-gray-800 dark:text-gray-100 mt-2">
                {stats.summary.totalRequests}
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
              <FileText size={24} className="text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 transition-colors">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">{t('adminDashboard.pending')}</p>
              <p className="text-3xl font-bold text-orange-600 dark:text-orange-400 mt-2">
                {stats.summary.pendingRequests}
              </p>
            </div>
            <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center">
              <Clock size={24} className="text-orange-600 dark:text-orange-400" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 transition-colors">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">{t('adminDashboard.completed')}</p>
              <p className="text-3xl font-bold text-green-600 dark:text-green-400 mt-2">
                {stats.summary.completedRequests}
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
              <CheckCircle size={24} className="text-green-600 dark:text-green-400" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 transition-colors">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">{t('adminDashboard.highPriority')}</p>
              <p className="text-3xl font-bold text-red-600 dark:text-red-400 mt-2">
                {stats.summary.highPriorityRequests}
              </p>
            </div>
            <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
              <AlertCircle size={24} className="text-red-600 dark:text-red-400" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 transition-colors">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">{t('adminDashboard.activeVolunteers')}</p>
              <p className="text-3xl font-bold text-purple-600 dark:text-purple-400 mt-2">
                {stats.volunteers.active}
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center">
              <Users size={24} className="text-purple-600 dark:text-purple-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Grafikler */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Günlük Talep Trendi */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 transition-colors">
          <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">
            {periodLabel} {t('adminDashboard.requestTrend')}
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={stats.requests.daily}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis 
                dataKey="date" 
                stroke="#6b7280"
                tick={{ fill: '#6b7280' }}
              />
              <YAxis stroke="#6b7280" tick={{ fill: '#6b7280' }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#fff', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px'
                }}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="count" 
                stroke="#3b82f6" 
                strokeWidth={2}
                name={t('adminDashboard.requestCount')}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Talepler Duruma Göre */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 transition-colors">
          <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">
            {t('adminDashboard.requestsByStatus')}
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={stats.requests.byStatus}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {stats.requests.byStatus.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Hizmet Tiplerine Göre */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 transition-colors">
          <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">
            {t('adminDashboard.requestsByType')}
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={stats.requests.byType}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis 
                dataKey="name" 
                stroke="#6b7280"
                tick={{ fill: '#6b7280' }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis stroke="#6b7280" tick={{ fill: '#6b7280' }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#fff', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px'
                }}
              />
              <Bar dataKey="value" fill="#3b82f6" name={t('adminDashboard.requestCount')} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Şehirlere Göre */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 transition-colors">
          <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">
            {t('adminDashboard.topCities')}
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={stats.requests.byCity} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis type="number" stroke="#6b7280" tick={{ fill: '#6b7280' }} />
              <YAxis 
                dataKey="name" 
                type="category" 
                stroke="#6b7280" 
                tick={{ fill: '#6b7280' }}
                width={100}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#fff', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px'
                }}
              />
              <Bar dataKey="value" fill="#10b981" name={t('adminDashboard.requestCount')} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Gönüllü Performans */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gönüllü Durumları */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 transition-colors">
          <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">
            {t('adminDashboard.volunteerStatus')}
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={stats.volunteers.byStatus}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {stats.volunteers.byStatus.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* En Aktif Gönüllüler */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 transition-colors">
          <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100 flex items-center gap-2">
            <Award className="text-yellow-500" />
            {t('adminDashboard.mostActiveVolunteers')}
          </h3>
          <div className="space-y-3">
            {stats.volunteers.topPerformers.length > 0 ? (
              stats.volunteers.topPerformers.map((volunteer, index) => (
                <div
                  key={volunteer.id}
                  className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800 dark:text-gray-100">
                        {volunteer.name}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {volunteer.email}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-blue-600 dark:text-blue-400">
                      {volunteer.totalRequests}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-500">
                      {t('adminDashboard.completedCount', { count: volunteer.completedRequests })}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                {t('adminDashboard.noData')}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Öncelik Dağılımı */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 transition-colors">
        <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">
          {t('adminDashboard.priorityDistribution')}
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={stats.requests.byPriority}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis 
              dataKey="name" 
              stroke="#6b7280"
              tick={{ fill: '#6b7280' }}
            />
            <YAxis stroke="#6b7280" tick={{ fill: '#6b7280' }} />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#fff', 
                border: '1px solid #e5e7eb',
                borderRadius: '8px'
              }}
            />
            <Bar dataKey="value" fill="#f59e0b" name={t('adminDashboard.requestCount')} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default AdminDashboard;

