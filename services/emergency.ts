// services/emergency.ts
import * as Battery from 'expo-battery';
import * as Location from 'expo-location';
import * as Network from 'expo-network';
import { apiService } from './api';
import { locationService } from './location';
import { secureStorage } from './secureStorage';
import { threatAnalyzer } from './threatAnalysis';

// Create a simple maps service fallback
const mapsService = {
  reverseGeocode: async (latitude: number, longitude: number): Promise<string> => {
    return locationService.reverseGeocode(latitude, longitude);
  },
  getSafeDirections: async (start: any, end: any) => {
    // Fallback implementation
    return {
      safety_score: 75,
      distance: 2.5,
      duration: 15
    };
  }
};

export class EmergencyService {
  
  // ✅ FIXED: Better user data retrieval that handles secureStorage auto-parsing
  private async getUserData() {
    try {
      const userData = await secureStorage.getItem('userData');
      console.log('🔍 UserData from secureStorage:', userData);
      
      if (!userData) {
        throw new Error('User not authenticated - please login again');
      }

      // ✅ FIXED: secureStorage already parses JSON, so no need to parse again
      // userData is already an object if it was stored as JSON

      // ✅ FIXED: Handle both _id (MongoDB) and id formats
      const userId = userData._id || userData.id;
      console.log('🔍 Extracted user ID:', userId, 'from data:', userData);
      
      if (!userId) {
        console.error('❌ User data structure missing ID:', userData);
        throw new Error('User ID not found - please login again');
      }

      return {
        id: userId, // Use _id as id for API calls
        name: userData.name || 'User',
        phone: userData.phone || '',
        email: userData.email || ''
      };

    } catch (error) {
      console.error('❌ Error getting user data:', error);
      throw error;
    }
  }

  async triggerEmergency(triggerType: string, additionalData: any = {}) {
    try {
      // ✅ FIXED: Use the new getUserData method
      const userData = await this.getUserData();
      
      if (!userData.id) {
        throw new Error('User ID not found - please login again');
      }

      console.log(`🔄 Gathering emergency data for user: ${userData.id}`);
      const emergencyData = await this.gatherEmergencyData(triggerType, additionalData);
      
      console.log('📡 Sending emergency data to backend...');
      
      // ✅ FIXED: Better error handling for backend responses
      let response;
      try {
        response = await apiService.triggerEmergency({
          userId: userData.id, // This now uses _id from MongoDB
          ...emergencyData
        });
      } catch (apiError: any) {
        console.error('Backend API error:', apiError);
        
        // If it's a JSON parse error, backend might be returning HTML error page
        if (apiError.message.includes('JSON Parse error') || apiError.message.includes('Unexpected character')) {
          throw new Error('Backend server error - please check if backend is running');
        }
        throw apiError;
      }
      
      // ✅ FIXED: Check if response has expected structure
      if (!response || !response.success) {
        throw new Error(response?.error || 'Emergency trigger failed');
      }
      
      console.log('✅ Emergency data sent successfully');
      return response;
    } catch (error) {
      console.error('Emergency trigger error:', error);
      throw error;
    }
  }

  private async gatherEmergencyData(triggerType: string, additionalData: any) {
    console.log('📍 Getting current location...');
    const location = await this.getCurrentLocation();
    
    console.log('🔋 Gathering device info...');
    const batteryLevel = await Battery.getBatteryLevelAsync();
    const networkState = await Network.getNetworkStateAsync();
    
    // Get safety assessment
    console.log('🛡️ Analyzing location threat...');
    let safetyData;
    try {
      safetyData = await threatAnalyzer.analyzeLocationThreat({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude
      });
      console.log(`📊 Safety score: ${safetyData.safety_score}, Risk level: ${safetyData.risk_level}`);
    } catch (error) {
      console.error('Safety assessment failed, using fallback:', error);
      safetyData = { 
        safety_score: 50, 
        risk_level: 'medium',
        recommendations: ['Use caution in this area'],
        factors: {
          timeOfDay: 0.5,
          dayOfWeek: 0.5,
          historicalRisk: 0.5
        }
      };
    }

    // Get address
    console.log('🏠 Getting address...');
    let address = 'Address not available';
    try {
      address = await mapsService.reverseGeocode(
        location.coords.latitude, 
        location.coords.longitude
      );
      console.log(`📍 Address: ${address}`);
    } catch (error) {
      console.error('Reverse geocode failed:', error);
    }

    const emergencyData = {
      triggerType,
      location: {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        accuracy: location.coords.accuracy,
        address: address,
        timestamp: new Date()
      },
      deviceInfo: {
        batteryLevel: Math.round(batteryLevel * 100),
        networkType: networkState.type,
        isConnected: networkState.isConnected,
        isInternetReachable: networkState.isInternetReachable
      },
      safetyAssessment: safetyData,
      timestamp: new Date().toISOString(),
      ...additionalData
    };

    console.log('📦 Emergency data gathered:', {
      location: `${emergencyData.location.latitude}, ${emergencyData.location.longitude}`,
      battery: `${emergencyData.deviceInfo.batteryLevel}%`,
      safetyScore: emergencyData.safetyAssessment.safety_score,
      hasEvidence: !!additionalData.evidence
    });

    return emergencyData;
  }

  private async getCurrentLocation(): Promise<Location.LocationObject> {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Highest
      });
      console.log(`📍 Location acquired: ${location.coords.latitude}, ${location.coords.longitude}`);
      return location;
    } catch (error) {
      console.error('Location error:', error);
      const lastLocation = await Location.getLastKnownPositionAsync();
      if (lastLocation) {
        console.log('📍 Using last known location');
        return lastLocation;
      }
      
      throw new Error('Unable to get location');
    }
  }

  // ✅ NEW: Get emergency history with evidence
  async getEmergencyHistory(userId: string) {
    try {
      const response = await apiService.getEmergencyHistory(userId);
      return response.alerts || [];
    } catch (error) {
      console.error('Get emergency history error:', error);
      return [];
    }
  }

  async getEnhancedSafeRoute(start: any, end: any) {
    try {
      const directions = await mapsService.getSafeDirections(start, end);
      let safetyData;
      try {
        safetyData = await threatAnalyzer.analyzeLocationThreat(start);
      } catch (error) {
        safetyData = { safety_score: 50 };
      }
      
      return {
        ...(directions || {}),
        safety_data: safetyData || {},
        overall_risk: this.calculateRouteRisk(directions, safetyData)
      };
    } catch (error) {
      console.error('Enhanced route error:', error);
      throw error;
    }
  }

  private calculateRouteRisk(directions: any, safetyData: any): string {
    const routeScore = directions?.safety_score || 50;
    const areaScore = safetyData?.safety_score || 50;
    const timeRisk = threatAnalyzer.getTimeBasedRisk();
    
    const overallScore = ((routeScore + areaScore) / 2) * (1 - timeRisk);
    
    if (overallScore >= 70) return 'Low';
    if (overallScore >= 50) return 'Moderate';
    if (overallScore >= 30) return 'High';
    return 'Very High';
  }

  // ✅ NEW: Debug method to check user data
  async debugUserData() {
    try {
      const userData = await secureStorage.getItem('userData');
      console.log('🐛 DEBUG - User Data from secureStorage:', userData);
      
      if (userData) {
        console.log('🐛 DEBUG - User ID (_id):', userData._id);
        console.log('🐛 DEBUG - User ID (id):', userData.id);
        console.log('🐛 DEBUG - Full user data:', JSON.stringify(userData, null, 2));
      } else {
        console.log('🐛 DEBUG - No user data found in secureStorage');
      }
      
      return userData;
    } catch (error) {
      console.error('🐛 DEBUG - Error reading user data:', error);
      return null;
    }
  }

  // ✅ NEW: Clear corrupted data and force re-login
  async clearUserData() {
    try {
      await secureStorage.clear();
      console.log('✅ User data cleared - please login again');
    } catch (error) {
      console.error('Error clearing user data:', error);
    }
  }
}

export const emergencyService = new EmergencyService();