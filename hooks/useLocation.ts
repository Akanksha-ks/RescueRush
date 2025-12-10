import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { Alert, Platform } from 'react-native';

export const useLocation = () => {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getLocation();
  }, []);

  const getLocation = async () => {
    try {
      setIsLoading(true);
      
      // Web fallback - expo-location doesn't work well on web
      if (Platform.OS === 'web') {
        console.log('Running on web - using fallback location');
        
        // Use a default location for web (San Francisco coordinates)
        const webLocation: Location.LocationObject = {
          coords: {
            latitude: 37.7749,
            longitude: -122.4194,
            altitude: null,
            accuracy: 50,
            altitudeAccuracy: null,
            heading: null,
            speed: null,
          },
          timestamp: Date.now(),
        };
        
        setLocation(webLocation);
        setError(null);
        setIsLoading(false);
        return;
      }

      // Mobile - use actual location services
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Permission to access location was denied');
        setIsLoading(false);
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      
      setLocation(currentLocation);
      setError(null);
      
    } catch (error) {
      console.error('Location error:', error);
      const errorMessage = Platform.OS === 'web' 
        ? 'Using default location for web demo'
        : 'Unable to get current location';
      
      setError(errorMessage);
      
      if (Platform.OS !== 'web') {
        Alert.alert('Location Error', 'Unable to access your location. Some features may not work properly.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const getCurrentAddress = async (): Promise<string> => {
    if (!location) return 'Location not available';
    
    // Web fallback
    if (Platform.OS === 'web') {
      return 'San Francisco, CA (Web Demo)';
    }
    
    try {
      const [address] = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
      
      return address 
        ? `${address.street || ''} ${address.city || ''} ${address.region || ''} ${address.postalCode || ''}`.trim()
        : 'Address not available';
    } catch (error) {
      console.error('Reverse geocode error:', error);
      return 'Address not available';
    }
  };

  const refreshLocation = async () => {
    await getLocation();
  };

  return {
    location,
    error,
    isLoading,
    getCurrentAddress,
    refreshLocation,
  };
};