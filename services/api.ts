import axios from 'axios';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { MAPS_CONFIG } from '../constants/Config';
import { GeocodingResponse } from '../types';
import { secureStorage } from './secureStorage';

const API_BASE_URL = "https://rescuerush-backend.onrender.com/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// ==================== REQUEST INTERCEPTOR ====================
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await secureStorage.getItem('userToken');
      if (token) config.headers.Authorization = `Bearer ${token}`;

      config.headers['X-Device-Id'] = Device.osInternalBuildId || 'unknown';
      config.headers['X-Platform'] = Platform.OS;
      config.headers['X-App-Version'] = '1.0.0';
      
    } catch (error) {
      console.log("Interceptor error:", error);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ==================== RESPONSE INTERCEPTOR ====================
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      secureStorage.removeItem('userToken');
      secureStorage.removeItem('userData');
    }
    return Promise.reject(err);
  }
);

// ==================== MAIN API CLASS ====================
class ApiService {

  // ---------- AUTH ----------
  async login(phone: string, password: string) {
    try {
      const res = await api.post('/auth/login', { phone, password });

      if (res.data.token) await secureStorage.setItem('userToken', res.data.token);
      if (res.data.user) await secureStorage.setItem('userData', JSON.stringify(res.data.user));

      return res.data;
    } catch (err: any) {
      throw new Error(err.response?.data?.error || "Login failed");
    }
  }

  async register(data: { phone: string; password: string; name: string }) {
    try {
      const res = await api.post('/auth/register', data);

      if (res.data.token) await secureStorage.setItem('userToken', res.data.token);
      if (res.data.user) await secureStorage.setItem('userData', JSON.stringify(res.data.user));

      return res.data;
    } catch (err: any) {
      throw new Error(err.response?.data?.error || "Registration failed");
    }
  }

  async requestOtp(phone: string) {
    try {
      const res = await api.post('/auth/request-otp', { phone });
      return res.data;
    } catch (err: any) {
      throw new Error(err.response?.data?.error || "Failed to send OTP");
    }
  }

  async verifyOtp(phone: string, otp: string, name?: string) {
    try {
      const res = await api.post('/auth/verify-otp', { phone, otp, name });

      if (res.data.token) await secureStorage.setItem('userToken', res.data.token);
      if (res.data.user) await secureStorage.setItem('userData', JSON.stringify(res.data.user));

      return res.data;
    } catch (err: any) {
      throw new Error(err.response?.data?.error || "OTP verification failed");
    }
  }

  async checkAuth() {
    try {
      const res = await api.get('/auth/check-auth');
      return res.data;
    } catch (err: any) {
      throw new Error(err.response?.data?.error || "Auth check failed");
    }
  }


  // ---------- EMERGENCY ----------
  async triggerEmergency(data: any) {
    try {
      const res = await api.post('/emergency/trigger', data);
      return res.data;
    } catch (err: any) {
      throw new Error(err.response?.data?.error || "Emergency trigger failed");
    }
  }

  async getEmergencyHistory(userId: string) {
    try {
      const res = await api.get(`/emergency/history/${userId}`);
      return res.data;
    } catch (err: any) {
      throw new Error(err.response?.data?.error || "Failed to load history");
    }
  }

  async cancelEmergency(alertId: string) {
    try {
      const res = await api.put(`/emergency/cancel/${alertId}`);
      return res.data;
    } catch (err: any) {
      throw new Error(err.response?.data?.error || "Cancel failed");
    }
  }


  // ---------- EVIDENCE ----------
  async uploadEvidence(formData: FormData) {
    try {
      const res = await api.post('/evidence/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 30000
      });

      return res.data;
    } catch (err: any) {
      throw new Error(err.response?.data?.error || "Evidence upload failed");
    }
  }

  async getEmergencyEvidence(id: string) {
    try {
      const res = await api.get(`/evidence/${id}`);
      return res.data;
    } catch (err: any) {
      throw new Error(err.response?.data?.error || "Failed to load evidence");
    }
  }

  async deleteEvidence(eId: string, evId: string) {
    try {
      const res = await api.delete(`/evidence/${eId}/${evId}`);
      return res.data;
    } catch (err: any) {
      throw new Error(err.response?.data?.error || "Failed to delete evidence");
    }
  }


 // ---------- CONTACTS ----------
async getEmergencyContacts(userId: string) {
  try {
    const res = await api.get(`/contacts/${userId}`);
    return res.data;
  } catch (err: any) {
    throw new Error(err.response?.data?.error || "Failed to load contacts");
  }
}

async addEmergencyContact(userId: string, data: { 
  name: string; 
  phone: string; 
  email: string; // Email is now required
  relationship: string; 
}) {
  try {
    const res = await api.post(`/contacts/${userId}`, data);
    return res.data;
  } catch (err: any) {
    throw new Error(err.response?.data?.error || "Failed to add contact");
  }
}

async removeEmergencyContact(userId: string, contactId: string) {
  try {
    const res = await api.delete(`/contacts/${userId}/${contactId}`);
    return res.data;
  } catch (err: any) {
    throw new Error(err.response?.data?.error || "Failed to remove contact");
  }
}

async updateEmergencyContact(userId: string, contactId: string, data: Partial<{
  name: string;
  phone: string;
  email: string; // Email is now required in updates
  relationship: string;
}>) {
  try {
    const res = await api.put(`/contacts/${userId}/${contactId}`, data);
    return res.data;
  } catch (err: any) {
    throw new Error(err.response?.data?.error || "Failed to update contact");
  }
}

  // ---------- LOCATION ----------
  async updateLocation(data: any) {
    try {
      const res = await api.post('/location/update', data);
      return res.data;
    } catch (err: any) {
      throw new Error(err.response?.data?.error || "Location update failed");
    }
  }

  async getSafeRoutes(data: any) {
    try {
      const res = await api.post('/location/safe-routes', data);
      return res.data;
    } catch (err: any) {
      throw new Error(err.response?.data?.error || "Failed to load routes");
    }
  }


  // ---------- NOTIFICATIONS ----------
  async updatePushToken(userId: string, pushToken: string) {
    try {
      const res = await api.post('/notifications/push-token', { userId, pushToken });
      return res.data;
    } catch (err: any) {
      throw new Error(err.response?.data?.error || "Failed to update push token");
    }
  }

  async sendEmergencyPushNotification(data: any) {
    try {
      const res = await api.post('/notifications/emergency', data);
      return res.data;
    } catch (err: any) {
      throw new Error(err.response?.data?.error || "Push notification failed");
    }
  }


  // ================= MAPS =================

  async geocodeAddress(address: string) {
    try {
      if (!MAPS_CONFIG.GOOGLE_MAPS_API_KEY)
        throw new Error("Google Maps key missing");

      const url =
        `${MAPS_CONFIG.GOOGLE_GEOCODE_API}?address=${encodeURIComponent(address + ", Bengaluru")}&key=${MAPS_CONFIG.GOOGLE_MAPS_API_KEY}`;

      const res = await this.fetchWithTimeout(url);

      if (!res.ok) throw new Error(`Geocode failed: ${res.status}`);

      const data: GeocodingResponse = await res.json();

      if (!data.results?.length) throw new Error("Address not found");

      const loc = data.results[0].geometry.location;

      return { lat: loc.lat, lng: loc.lng, address: data.results[0].formatted_address };

    } catch (err) {
      console.error("Geocode error:", err);
      return this.mockGeocode(address);
    }
  }

  async getDirections(origin: { lat: number; lng: number }, dest: { lat: number; lng: number }) {
    try {
      if (!MAPS_CONFIG.MAPBOX_ACCESS_TOKEN)
        throw new Error("Mapbox key missing");

      const coords = `${origin.lng},${origin.lat};${dest.lng},${dest.lat}`;
      const url =
        `${MAPS_CONFIG.MAPBOX_DIRECTIONS_API}/${coords}?access_token=${MAPS_CONFIG.MAPBOX_ACCESS_TOKEN}&geometries=geojson&overview=full`;

      const res = await this.fetchWithTimeout(url);
      if (!res.ok) throw new Error(`Directions failed: ${res.status}`);

      const data = await res.json();
      if (!data.routes?.length) throw new Error("No routes found");

      return data;

    } catch (err) {
      console.error("Directions error:", err);
      return this.mockDirections(origin, dest);
    }
  }

  async getOpenRouteDirections(origin: any, dest: any) {
    try {
      if (!MAPS_CONFIG.OPENROUTE_API_KEY)
        throw new Error("OpenRoute key missing");

      const body = {
        coordinates: [
          [origin.lng, origin.lat],
          [dest.lng, dest.lat]
        ],
        instructions: false
      };

      const res = await this.fetchWithTimeout(
        MAPS_CONFIG.OPENROUTE_DIRECTIONS_API,
        {
          method: "POST",
          headers: {
            "Authorization": MAPS_CONFIG.OPENROUTE_API_KEY,
            "Content-Type": "application/json"
          },
          body: JSON.stringify(body)
        }
      );

      if (!res.ok) throw new Error(`OpenRoute failed: ${res.status}`);

      return await res.json();

    } catch (err) {
      console.error("OpenRoute error:", err);
      throw err;
    }
  }

  // ==================== UTILITY METHODS ====================

  async checkNetworkStatus() {
    try {
      // Simple network check - try to call health endpoint
      const response = await api.get('/health');
      return response.status === 200;
    } catch (error) {
      return false;
    }
  }

  // ==================== HELPER METHODS ====================

  // Helper method for external API calls
  private async fetchWithTimeout(url: string, options: RequestInit = {}, timeout: number = 10000) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);
    
    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  }

  // ==================== MOCK FALLBACK METHODS ====================

  private mockGeocode(address: string): { lat: number; lng: number; address: string } {
    const bengaluruLocations: { [key: string]: { lat: number; lng: number } } = {
      'mg road': { lat: 12.9755, lng: 77.6050 },
      'koramangala': { lat: 12.9345, lng: 77.6260 },
      'whitefield': { lat: 12.9698, lng: 77.7500 },
      'electronic city': { lat: 12.8456, lng: 77.6650 },
      'majestic': { lat: 12.9770, lng: 77.5710 },
      'shivajinagar': { lat: 12.9910, lng: 77.6000 },
      'hsr layout': { lat: 12.9110, lng: 77.6460 },
      'indiranagar': { lat: 12.9785, lng: 77.6405 },
    };

    const normalizedAddress = address.toLowerCase().trim();
    const location = bengaluruLocations[normalizedAddress] || {
      lat: 12.9716 + (Math.random() - 0.5) * 0.05,
      lng: 77.5946 + (Math.random() - 0.5) * 0.05
    };

    return {
      ...location,
      address: `${address}, Bengaluru, Karnataka`,
    };
  }

  private mockDirections(origin: { lat: number; lng: number }, destination: { lat: number; lng: number }) {
    const distance = this.calculateDistance(origin, destination);
    const duration = distance * 3; // Assuming 20 km/h average speed
    
    return {
      routes: [{
        distance: distance * 1000, // Convert to meters
        duration: duration * 60, // Convert to seconds
        geometry: {
          type: 'LineString',
          coordinates: this.generateMockCoordinates(origin, destination),
        },
      }],
    };
  }

  private calculateDistance(origin: { lat: number; lng: number }, destination: { lat: number; lng: number }): number {
    const R = 6371;
    const dLat = (destination.lat - origin.lat) * Math.PI / 180;
    const dLng = (destination.lng - origin.lng) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(origin.lat * Math.PI / 180) * Math.cos(destination.lat * Math.PI / 180) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  private generateMockCoordinates(origin: { lat: number; lng: number }, destination: { lat: number; lng: number }) {
    const coordinates = [];
    const steps = 10;
    
    for (let i = 0; i <= steps; i++) {
      const progress = i / steps;
      const lat = origin.lat + (destination.lat - origin.lat) * progress;
      const lng = origin.lng + (destination.lng - origin.lng) * progress;
      coordinates.push([lng, lat]);
    }
    
    return coordinates;
  }
}

export const apiService = new ApiService();
export default api;