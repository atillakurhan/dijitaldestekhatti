import { Volunteer } from '../types';
import { volunteersApi } from './api';

// Cache için
let volunteersCache: Volunteer[] | null = null;

export const getVolunteers = async (): Promise<Volunteer[]> => {
  try {
    const volunteers = await volunteersApi.getAll();
    volunteersCache = volunteers;
    return volunteers;
  } catch (error: any) {
    // Fallback to cache or empty array
    if (volunteersCache) {
      return volunteersCache;
    }
    throw error; // Cache yoksa hatayı fırlat
  }
};

export const saveVolunteers = async (volunteers: Volunteer[]): Promise<void> => {
  // Backend'de gönüllüler otomatik kaydediliyor, burada sadece cache güncelle
  volunteersCache = volunteers;
};

// Cookie tabanlı auth - HttpOnly cookie olduğu için frontend'den okunamaz
// Backend'den /api/volunteers/me endpoint'i ile alınır
export const getAuth = async (): Promise<Volunteer | null> => {
  try {
    const volunteer = await volunteersApi.getMe();
    return volunteer;
  } catch (error: any) {
    return null;
  }
};

export const saveAuth = async (_volunteer: Volunteer) => {
  // Cookie backend tarafından set edildi
};

export const clearAuth = async () => {
  try {
    await volunteersApi.logout();
  } catch (error) {
    // Hata sessizce yok sayılıyor
  }
};

export const isAuthenticated = async (): Promise<boolean> => {
  const auth = await getAuth();
  return auth !== null;
};

export const login = async (email: string, password: string): Promise<Volunteer> => {
  const volunteer = await volunteersApi.login(email, password);
  return volunteer;
};

