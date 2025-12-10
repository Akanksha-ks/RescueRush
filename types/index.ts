export interface EmergencyContact {
  _id: string;
  name: string;
  phone: string;
  email: string; // Required email field
  relationship: string;
  priority: number;
  addedAt?: string;
}

export interface User {
  _id: string;
  phone: string;
  name: string;
  email?: string;
  emergencyContacts: EmergencyContact[];
  locationHistory?: Array<{
    latitude: number;
    longitude: number;
    accuracy: number;
    timestamp: string;
  }>;
  fcmToken?: string;
  lastLogin?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Location {
  latitude: number;
  longitude: number;
}

export interface Route {
  id: string;
  name: string;
  duration: string;
  distance: string;
  safetyScore: number;
  features: string[];
  coordinates: Location[];
  warnings: string[];
  crimeHotspots: CrimeHotspot[];
  safeZones: SafeZone[];
  polyline?: string;
}

export interface CrimeHotspot {
  id: string;
  latitude: number;
  longitude: number;
  crimeType: string;
  riskLevel: 'low' | 'medium' | 'high';
  radius: number;
  reportedDate: string;
  description: string;
  frequency: number;
  area: string;
}

export interface SafeZone {
  id: string;
  latitude: number;
  longitude: number;
  type: 'police_station' | 'hospital' | 'fire_station' | 'security_office' | 'public_place' | 'metro_station';
  name: string;
  radius: number;
  contact?: string;
  area: string;
}

export interface DirectionsResponse {
  routes: Array<{
    distance: number;
    duration: number;
    geometry: string;
  }>;
}

export interface GeocodingResponse {
  results: Array<{
    geometry: {
      location: {
        lat: number;
        lng: number;
      };
    };
    formatted_address: string;
  }>;
  status: string;
}

export interface Evidence {
  _id?: string;
  type: 'photo' | 'audio';
  filename: string;
  url: string;
  thumbnailUrl?: string;
  duration?: number;
  size: number;
  mimetype: string;
  uploadedAt: string;
  description?: string;
}

export interface EmergencyAlert {
  _id: string;
  userId: string;
  triggerType: string;
  timestamp: string;
  location: {
    latitude: number;
    longitude: number;
    accuracy: number;
    address: string;
  };
  safetyAssessment: {
    safety_score: number;
    risk_level: string;
    recommendations: string[];
  };
  evidence: Evidence[];
  status: string;
  deviceInfo: {
    batteryLevel: number;
    networkType: string;
  };
}

export interface RoutePreferences {
  avoidDarkAreas: boolean;
  preferWellLit: boolean;
  maxWalkingDistance: number;
  safetyPriority: 'high' | 'medium' | 'low';
}

export interface RouteCalculationRequest {
  startLocation: Location;
  endLocation: Location;
  preferences: RoutePreferences;
}