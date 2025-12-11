import { Volunteer } from '../types';

// API URL'ini dinamik olarak belirle
// Eğer frontend IP adresinden çalışıyorsa, backend'i de aynı IP'den çağır
const getApiBaseUrl = () => {
  // Environment variable varsa onu kullan
  const envUrl = (import.meta as any).env?.VITE_API_URL;
  if (envUrl) {
    return envUrl;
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
  update: (id: number, data: any) => apiRequest<Volunteer>(`/volunteers/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
};

// Requests API
export const requestsApi = {
  getAll: () => apiRequest('/requests'),
  create: (data: any) => apiRequest('/requests', {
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
  getAll: () => apiRequest('/announcements'),
  create: (data: any) => apiRequest('/announcements', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id: number, data: any) => apiRequest(`/announcements/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id: number) => apiRequest(`/announcements/${id}`, {
    method: 'DELETE',
  }),
};

