// OpenStreetMap Nominatim API utility functions

interface NominatimResult {
  place_id: number;
  licence: string;
  osm_type: string;
  osm_id: number;
  lat: string;
  lon: string;
  display_name: string;
  address: {
    city?: string;
    town?: string;
    district?: string;
    neighbourhood?: string;
    suburb?: string;
    road?: string;
    house_number?: string;
    postcode?: string;
    country?: string;
    country_code?: string;
  };
  boundingbox: string[];
}

// Rate limiting için - Nominatim API 1 saniyede 1 istek limiti var
let lastRequestTime = 0;
const MIN_REQUEST_INTERVAL = 1000; // 1 saniye

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const waitForRateLimit = async () => {
  const now = Date.now();
  const timeSinceLastRequest = now - lastRequestTime;
  if (timeSinceLastRequest < MIN_REQUEST_INTERVAL) {
    await delay(MIN_REQUEST_INTERVAL - timeSinceLastRequest);
  }
  lastRequestTime = Date.now();
};

// İlçeleri getir
export const getDistrictsFromOSM = async (city: string): Promise<string[]> => {
  try {
    await waitForRateLimit();
    
    const query = `${city}, Turkey`;
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&countrycodes=tr&limit=50&addressdetails=1`;
    
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'DigitalSupportApp/1.0' // Nominatim için gerekli
      }
    });
    
    if (!response.ok) {
      return [];
    }
    
    const data: NominatimResult[] = await response.json();
    
    // İlçeleri çıkar (district, suburb, neighbourhood alanlarından)
    const districts = new Set<string>();
    data.forEach(result => {
      if (result.address.district) {
        districts.add(result.address.district);
      }
      if (result.address.suburb && result.address.suburb !== result.address.district) {
        districts.add(result.address.suburb);
      }
    });
    
    return Array.from(districts).sort();
  } catch (error) {
    return [];
  }
};

// Mahalleleri getir
export const getNeighborhoodsFromOSM = async (city: string, district: string): Promise<string[]> => {
  try {
    await waitForRateLimit();
    
    const query = `${district}, ${city}, Turkey`;
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&countrycodes=tr&limit=50&addressdetails=1`;
    
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'DigitalSupportApp/1.0'
      }
    });
    
    if (!response.ok) {
      return [];
    }
    
    const data: NominatimResult[] = await response.json();
    
    // Mahalleleri çıkar
    const neighborhoods = new Set<string>();
    data.forEach(result => {
      if (result.address.neighbourhood) {
        neighborhoods.add(result.address.neighbourhood);
      }
      if (result.address.suburb && result.address.suburb !== district) {
        neighborhoods.add(result.address.suburb);
      }
    });
    
    return Array.from(neighborhoods).sort();
  } catch (error) {
    return [];
  }
};

// Adres koordinatlarını getir (geocoding)
export const geocodeAddress = async (
  city: string,
  district?: string,
  neighborhood?: string,
  street?: string,
  _apartmentNo?: string
): Promise<{ lat: number; lng: number } | null> => {
  try {
    await waitForRateLimit();
    
    // Adres string'i oluştur
    const addressParts: string[] = [];
    if (street) addressParts.push(street);
    if (neighborhood) addressParts.push(neighborhood);
    if (district) addressParts.push(district);
    addressParts.push(city);
    addressParts.push('Turkey');
    
    const query = addressParts.join(', ');
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&countrycodes=tr&limit=1`;
    
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'DigitalSupportApp/1.0'
      }
    });
    
    if (!response.ok) {
      return null;
    }
    
    const data: NominatimResult[] = await response.json();
    
    if (data.length > 0) {
      return {
        lat: parseFloat(data[0].lat),
        lng: parseFloat(data[0].lon)
      };
    }
    
    return null;
  } catch (error) {
    return null;
  }
};

// Reverse geocoding - koordinatlardan adres bilgisi
export const reverseGeocode = async (lat: number, lng: number): Promise<{
  city?: string;
  district?: string;
  neighborhood?: string;
  street?: string;
  address?: string;
} | null> => {
  try {
    await waitForRateLimit();
    
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1`;
    
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'DigitalSupportApp/1.0'
      }
    });
    
    if (!response.ok) {
      return null;
    }
    
    const data: NominatimResult = await response.json();
    
    if (data && data.address) {
      return {
        city: data.address.city || data.address.town,
        district: data.address.district || data.address.suburb,
        neighborhood: data.address.neighbourhood,
        street: data.address.road,
        address: data.display_name
      };
    }
    
    return null;
  } catch (error) {
    return null;
  }
};

