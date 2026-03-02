import { Announcement } from '../types';
import { announcementsApi } from './api';

// Cache için
let announcementsCache: Announcement[] | null = null;

export const getAnnouncements = async (lang?: 'tr' | 'en'): Promise<Announcement[]> => {
  try {
    const announcements = await announcementsApi.getAll(lang);
    announcementsCache = announcements;
    return announcements;
  } catch (error) {
    // Fallback to cache or empty array
    return announcementsCache || [];
  }
};

export const saveAnnouncements = async (announcements: Announcement[]): Promise<void> => {
  // Backend'de duyurular otomatik kaydediliyor, burada sadece cache güncelle
  announcementsCache = announcements;
};

export const saveAnnouncement = async (announcement: Omit<Announcement, 'id' | 'createdAt'>): Promise<Announcement> => {
  const newAnnouncement = await announcementsApi.create(announcement);
  if (announcementsCache) {
    announcementsCache = [newAnnouncement, ...announcementsCache];
  }
  return newAnnouncement;
};

export const deleteAnnouncement = async (id: number): Promise<void> => {
  await announcementsApi.delete(id);
  if (announcementsCache) {
    announcementsCache = announcementsCache.filter(a => a.id !== id);
  }
};

