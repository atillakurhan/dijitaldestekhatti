export type ServiceType = 'technical' | 'psychosocial' | 'volunteer' | 'appointment' | 'health' | null;

export type Request = {
  id: number;
  name: string;
  type: string;
  priority: 'Yüksek' | 'Orta' | 'Düşük';
  time: string;
  status: 'pending' | 'accepted' | 'in_progress';
  location?: {
    lat: number;
    lng: number;
    address: string;
    city?: string;
    district?: string;
    neighborhood?: string;
    apartmentNo?: string;
    street?: string;
  };
  assignedTo?: number; // Volunteer ID
  // Kimlik bilgileri
  phone?: string;
  age?: number;
  gender?: string;
  notes?: string;
};

export type Skill = 'first_aid' | 'psychology' | 'technical_repair' | 'cooking' | 'shopping' | 'transportation' | 'companionship' | 'other';

export type AvailabilityStatus = 'available' | 'busy' | 'offline';

export type Volunteer = {
  id: number;
  name: string;
  email: string;
  password: string;
  phone?: string;
  isActive?: boolean;
  lastActive?: string;
  skills?: Skill[]; // Yetkinlikler
  availabilityStatus?: AvailabilityStatus; // Müsaitlik durumu
  isApproved?: boolean; // Onay durumu
  isAdmin?: boolean; // Admin yetkisi
};

export type Announcement = {
  id: number;
  title: string;
  message: string;
  createdAt: string;
  createdBy: number; // Volunteer ID
  priority: 'normal' | 'urgent';
};

