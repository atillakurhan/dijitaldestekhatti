import { Volunteer, Request, Announcement } from '../types';
import { TANITIM } from '../demo';

// API URL'ini dinamik olarak belirle
export const getApiBaseUrl = () => {
  // Environment variable varsa onu kullan
  const envUrl = import.meta.env.VITE_API_URL;
  if (envUrl) {
    return envUrl.endsWith('/api') ? envUrl : `${envUrl}/api`;
  }
  
  // Frontend'in çalıştığı host'u al
  const currentHost = window.location.hostname;
  
  // Eğer localhost veya 127.0.0.1 ise localhost kullan
  if (currentHost === 'localhost' || currentHost === '127.0.0.1') {
    return 'http://localhost:3001/api';
  }
  
  // Aksi halde aynı IP'yi kullan (backend'in de aynı IP'den çalıştığını varsay)
  // Backend 0.0.0.0 host'undan dinliyor, bu yüzden IP adresinden erişilebilir
  return `http://${currentHost}:3001/api`;
};

const API_BASE_URL = getApiBaseUrl();

// Generic API helper
export async function apiRequest<T>(endpoint: string, options?: RequestInit): Promise<T> {
  if (TANITIM) {
    const { demoRequest } = await import('../demo/demoApi');
    return demoRequest<T>(endpoint, options);
  }
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      credentials: 'include', // Cookie'lerin gönderilmesi için
      ...options,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Network error' }));
      throw new Error(error.error || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  } catch (error: any) {
    // Network hatası veya CORS hatası
    if (error.message === 'Failed to fetch' || error.name === 'TypeError') {
      throw new Error('Sunucuya bağlanılamıyor. Lütfen server\'ın çalıştığından emin olun.');
    }
    throw error;
  }
}

// Volunteers API
export const volunteersApi = {
  getAll: () => apiRequest<Volunteer[]>('/volunteers'),
  create: (data: any) => apiRequest<Volunteer>('/volunteers', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  login: (email: string, password: string) => apiRequest<Volunteer>('/volunteers/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  }),
  logout: () => apiRequest<{ message: string }>('/volunteers/logout', {
    method: 'POST',
  }),
  getMe: () => apiRequest<Volunteer | null>('/volunteers/me'),
  updatePreferredLanguage: (lang: 'tr' | 'en') => apiRequest<{ preferredLanguage: string }>('/volunteers/me', {
    method: 'PATCH',
    body: JSON.stringify({ preferredLanguage: lang }),
  }),
  update: (id: number, data: any) => apiRequest<Volunteer>(`/volunteers/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
};

// Requests API
export const requestsApi = {
  getAll: () => apiRequest<Request[]>('/requests'),
  create: (data: any) => apiRequest<Request>('/requests', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id: number, data: any) => apiRequest(`/requests/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id: number) => apiRequest(`/requests/${id}`, {
    method: 'DELETE',
  }),
};

// Announcements API
export const announcementsApi = {
  getAll: (lang?: 'tr' | 'en') => apiRequest<Announcement[]>(lang ? `/announcements?lang=${lang}` : '/announcements'),
  create: (data: any) => apiRequest<Announcement>('/announcements', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id: number, data: any) => apiRequest<Announcement>(`/announcements/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id: number) => apiRequest(`/announcements/${id}`, {
    method: 'DELETE',
  }),
};

// Admin API
export const adminApi = {
  stats: <T>(period: string) => apiRequest<T>(`/admin/stats?period=${period}`),
  pendingVolunteers: () => apiRequest<Volunteer[]>('/admin/pending-volunteers'),
  allVolunteers: () => apiRequest<Volunteer[]>('/admin/all-volunteers'),
  approve: (id: number) => apiRequest<{ emailSent?: boolean }>(`/admin/approve-volunteer/${id}`, { method: 'POST' }),
  reject: (id: number, reason: string) => apiRequest(`/admin/reject-volunteer/${id}`, {
    method: 'POST',
    body: JSON.stringify({ reason }),
  }),
  setAdmin: (id: number, isAdmin: boolean) => apiRequest(`/admin/toggle-admin/${id}`, {
    method: 'POST',
    body: JSON.stringify({ isAdmin }),
  }),
};
