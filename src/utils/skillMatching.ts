import { Request, Volunteer, Skill } from '../types';

// Talep tipine göre gerekli yetkinlikleri döndür
export const getRequiredSkillsForRequest = (requestType: string): Skill[] => {
  const typeLower = requestType.toLowerCase();
  
  if (typeLower.includes('teknik') || typeLower.includes('tamir')) {
    return ['technical_repair'];
  }
  
  if (typeLower.includes('psikolojik') || typeLower.includes('psikososyal')) {
    return ['psychology'];
  }
  
  if (typeLower.includes('sağlık') || typeLower.includes('ilk yardım') || typeLower.includes('acil')) {
    return ['first_aid'];
  }
  
  if (typeLower.includes('gönüllü') || typeLower.includes('yardım')) {
    return ['companionship', 'cooking', 'shopping', 'transportation'];
  }
  
  if (typeLower.includes('randevu')) {
    return ['transportation', 'companionship'];
  }
  
  // Varsayılan olarak tüm yetkinlikler
  return ['first_aid', 'psychology', 'technical_repair', 'cooking', 'shopping', 'transportation', 'companionship'];
};

// Talep için uygun gönüllüleri bul
export const findMatchingVolunteers = (
  request: Request,
  volunteers: Volunteer[]
): Volunteer[] => {
  const requiredSkills = getRequiredSkillsForRequest(request.type);
  
  return volunteers.filter(volunteer => {
    // Müsait olmalı
    if (volunteer.availabilityStatus !== 'available' && volunteer.availabilityStatus !== 'busy') {
      return false;
    }
    
    // Aktif olmalı
    if (volunteer.isActive === false) {
      return false;
    }
    
    // Gerekli yetkinliklerden en az birine sahip olmalı
    const volunteerSkills = volunteer.skills || [];
    return requiredSkills.some(skill => volunteerSkills.includes(skill));
  });
};

// Bildirim gönder (gerçek uygulamada WebSocket veya push notification kullanılabilir)
export const notifyMatchingVolunteers = (
  request: Request,
  matchingVolunteers: Volunteer[]
): void => {
  // Gerçek uygulamada burada WebSocket veya push notification gönderilir
  // Örnek: sendPushNotification(volunteer.id, `Yeni ${request.type} talebi: ${request.name}`);
};

