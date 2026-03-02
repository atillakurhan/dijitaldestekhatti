// API bağlantısını test etmek için utility
import { getApiBaseUrl } from './api';

export const testConnection = async (): Promise<{ success: boolean; message: string }> => {
  try {
    const apiUrl = getApiBaseUrl();
    const baseUrl = apiUrl.endsWith('/api') ? apiUrl.slice(0, -4) : apiUrl;
    const response = await fetch(`${baseUrl}/api/health`, {
      method: 'GET',
      credentials: 'include',
    });
    
    if (response.ok) {
      await response.json();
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
  const apiUrl = getApiBaseUrl();
  const baseUrl = apiUrl.endsWith('/api') ? apiUrl.slice(0, -4) : apiUrl;
  return {
    apiUrl,
    baseUrl,
    healthCheck: `${baseUrl}/api/health`
  };
};

