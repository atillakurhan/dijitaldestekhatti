import { apiRequest } from './api';

export interface Feedback {
  id: number;
  name?: string;
  phone?: string;
  message: string;
  rating?: number;
  createdAt: string;
}

// Tüm geri bildirimleri getir
export const getFeedbacks = async (): Promise<Feedback[]> => {
  return apiRequest<Feedback[]>('/feedbacks');
};

// Yeni geri bildirim oluştur
export const createFeedback = async (feedback: Omit<Feedback, 'id' | 'createdAt'>): Promise<Feedback> => {
  return apiRequest<Feedback>('/feedbacks', {
    method: 'POST',
    body: JSON.stringify(feedback),
  });
};

// Geri bildirim sil
export const deleteFeedback = async (id: number): Promise<void> => {
  return apiRequest(`/feedbacks/${id}`, {
    method: 'DELETE',
  });
};

