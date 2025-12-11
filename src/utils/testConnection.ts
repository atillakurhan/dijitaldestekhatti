// API bağlantısını test etmek için utility
import { API_BASE_URL } from './api';

export const testConnection = async (): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await fetch(`${API_BASE_URL.replace('/api', '')}/api/health`, {
      method: 'GET',
      credentials: 'include',
    });
    
    if (response.ok) {
      const data = await response.json();
      return { success: true, message: 'Bağlantı başarılı!' };
    } else {
      return { success: false, message: `HTTP ${response.status}: ${response.statusText}` };
    }
  } catch (error: any) {
    return { 
      success: false, 
      message: `Bağlantı hatası: ${error.message || 'Sunucuya ulaşılamıyor'}` 
    };
  }
};

export const getApiInfo = () => {
  return {
    apiUrl: API_BASE_URL,
    baseUrl: API_BASE_URL.replace('/api', ''),
    healthCheck: `${API_BASE_URL.replace('/api', '')}/api/health`
  };
};

