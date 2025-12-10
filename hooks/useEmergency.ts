import { useCallback, useState } from 'react';
import { Alert, Linking } from 'react-native';
import { useDispatch } from 'react-redux';
import { useAuth } from '../contexts/AuthContext';
import { emergencyService } from '../services/emergency';
import { notificationService } from '../services/notifications';
import { triggerEmergencyAlert } from '../store/slices/emergencySlice';

export const useEmergency = () => {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const [isEmergencyActive, setIsEmergencyActive] = useState(false);

  const triggerEmergency = useCallback(async (
    triggerType: 'sos' | 'shake' | 'voice' | 'manual' | 'auto',
    evidence?: any
  ) => {
    try {
      if (!user) {
        Alert.alert('Error', 'Please login to use emergency features');
        return;
      }

      setIsEmergencyActive(true);
      
      // Dispatch to Redux store
      dispatch(triggerEmergencyAlert({
        triggerType,
        timestamp: new Date().toISOString(),
        evidence,
      }));

      console.log(`🚨 Triggering emergency via ${triggerType}...`);

      // Send to emergency service
      const response = await emergencyService.triggerEmergency(triggerType, evidence);

      // Call emergency services (112) - IMMEDIATELY
      console.log('📞 Calling emergency services: 112');
      await callEmergencyServices();

      // Send immediate emergency notification
      console.log('📱 Sending emergency notifications...');
      await notificationService.sendImmediateEmergencyNotification(
        user.name,
        response.alert?.location || { latitude: 0, longitude: 0 }
      );

      Alert.alert(
        '🚨 Emergency Alert Activated',
        'Emergency services (112) called and your location has been sent to emergency contacts.',
        [{ text: 'OK' }]
      );

      console.log('✅ Emergency activated successfully');

      return response;

    } catch (error: any) {
      console.error('Emergency trigger error:', error);
      
      // Fallback: Still try to call emergency services
      await callEmergencyServices();
      
      Alert.alert(
        'Emergency Mode Activated', 
        'Emergency services called. Some features may not work.',
        [{ text: 'OK' }]
      );
      throw error;
    } finally {
      setIsEmergencyActive(false);
    }
  }, [dispatch, user]);

  const callEmergencyServices = async () => {
    try {
      await Linking.openURL('tel:112');
    } catch (error) {
      console.error('Failed to call emergency services:', error);
      // Fallback for web or simulator
      Alert.alert('Emergency', 'Please call 112 manually for emergency services.');
    }
  };

  const cancelEmergency = useCallback(async () => {
    try {
      setIsEmergencyActive(false);
      Alert.alert('Emergency Cancelled', 'The emergency alert has been cancelled.');
    } catch (error) {
      console.error('Cancel emergency error:', error);
    }
  }, []);

  return {
    isEmergencyActive,
    triggerEmergency,
    cancelEmergency,
  };
};