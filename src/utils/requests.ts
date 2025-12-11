import { Request, Volunteer } from '../types';
import { requestsApi } from './api';
import { findMatchingVolunteers, notifyMatchingVolunteers } from './skillMatching';

// Cache için
let requestsCache: Request[] | null = null;

export const getRequests = async (): Promise<Request[]> => {
  try {
    const requests = await requestsApi.getAll();
    requestsCache = requests;
    return requests;
  } catch (error) {
    // Fallback to cache or empty array
    return requestsCache || [];
  }
};

export const createRequest = async (
  request: Omit<Request, 'id' | 'time' | 'status'>,
  volunteers?: Volunteer[]
): Promise<Request> => {
  const newRequest = await requestsApi.create(request);
  if (requestsCache) {
    requestsCache = [newRequest, ...requestsCache];
  }
  
  // Yetkinlik eşleşmesi ve bildirim gönder
  if (volunteers && volunteers.length > 0) {
    const matchingVolunteers = findMatchingVolunteers(newRequest, volunteers);
    notifyMatchingVolunteers(newRequest, matchingVolunteers);
  }
  
  return newRequest;
};

export const updateRequest = async (id: number, updates: Partial<Request>): Promise<void> => {
  await requestsApi.update(id, updates);
  if (requestsCache) {
    requestsCache = requestsCache.map(req => 
      req.id === id ? { ...req, ...updates } : req
    );
  }
};

export const deleteRequest = async (id: number): Promise<void> => {
  await requestsApi.delete(id);
  if (requestsCache) {
    requestsCache = requestsCache.filter(req => req.id !== id);
  }
};

