import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { useDispatch } from 'react-redux';
import { updateLocation } from '../store/slices/locationSlice';

export default function LocationTracker() {
  const dispatch = useDispatch();

  // 👇 Specify the correct types for state
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        // Request permissions
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setErrorMsg('Permission to access location was denied');
          return;
        }

        if (Platform.OS === 'android') {
          await Location.requestBackgroundPermissionsAsync();
        }

        // Get current position
        const currentLocation = await Location.getCurrentPositionAsync({});
        setLocation(currentLocation);
        dispatch(updateLocation(currentLocation.coords));

        // Watch for updates
        const locationSubscription = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.High,
            timeInterval: 5000,
            distanceInterval: 10,
          },
          (newLocation) => {
            setLocation(newLocation);
            dispatch(updateLocation(newLocation.coords));
          }
        );

        return () => {
          locationSubscription?.remove();
        };
      } catch (error) {
        console.error('Location error:', error);
        setErrorMsg('Error getting location');
      }
    })();
  }, [dispatch]);

  return null;
}
