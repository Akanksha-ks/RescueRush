import { Accelerometer } from 'expo-sensors';
import { useEffect, useRef, useState } from 'react';
import { Alert, Linking, Vibration } from 'react-native';
import { useEmergency } from './useEmergency';

interface UseShakeDetectionProps {
  sensitivity?: number;
  cooldown?: number;
  enabled?: boolean;
}

export const useShakeDetection = ({
  sensitivity = 2.5,
  cooldown = 5000,
  enabled = true
}: UseShakeDetectionProps = {}) => {

  // FIX 1: Provide an explicit boolean initial value
  const [isShakeEnabled, setIsShakeEnabled] = useState<boolean>(enabled);

  const { triggerEmergency } = useEmergency();
  
  const lastAcceleration = useRef({ x: 0, y: 0, z: 0 });
  const lastShakeTime = useRef(0);
  const shakeCount = useRef(0);
  const isProcessing = useRef(false);

  // FIX 2: NodeJS.Timeout breaks in React Native → use proper cross-platform type
  const shakeTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let subscription: any;
    let isMounted = true;

    const startShakeDetection = async () => {
      if (!isShakeEnabled || !enabled) return;

      try {
        const isAvailable = await Accelerometer.isAvailableAsync();
        if (!isAvailable) {
          console.log('Accelerometer not available on this device');
          return;
        }

        // Faster update interval for better detection
        Accelerometer.setUpdateInterval(50);

        subscription = Accelerometer.addListener((accelerometerData) => {
          if (!isMounted || isProcessing.current) return;

          handleShakeDetection(accelerometerData);
        });

        console.log('Shake detection started with sensitivity:', sensitivity);

      } catch (error) {
        console.error('Error starting shake detection:', error);
      }
    };

    const handleShakeDetection = (data: { x: number; y: number; z: number }) => {
      const { x, y, z } = data;
      const currentTime = Date.now();

      // Calculate acceleration differences
      const deltaX = Math.abs(x - lastAcceleration.current.x);
      const deltaY = Math.abs(y - lastAcceleration.current.y);
      const deltaZ = Math.abs(z - lastAcceleration.current.z);

      // Use sum of deltas for better shake detection
      const acceleration = deltaX + deltaY + deltaZ;

      // Check if shake is detected
      if (acceleration > sensitivity) {
        // Check cooldown period
        if (currentTime - lastShakeTime.current < 300) {
          return; // Too soon between shakes
        }

        shakeCount.current++;
        lastShakeTime.current = currentTime;

        console.log(`Shake detected! Count: ${shakeCount.current}, Acceleration: ${acceleration.toFixed(2)}`);

        // Clear previous timeout
        if (shakeTimeout.current) {
          clearTimeout(shakeTimeout.current);
        }

        // Reset shake count after 2 seconds of inactivity
        shakeTimeout.current = setTimeout(() => {
          shakeCount.current = 0;
          console.log('Shake count reset due to timeout');
        }, 2000);

        // Trigger emergency after 3 rapid shakes within 1.5 seconds
        if (shakeCount.current >= 3) {
          const timeWindow = currentTime - (lastShakeTime.current - 500 * 2);
          if (timeWindow < 1500) {
            console.log('🚨 TRIPLE SHAKE DETECTED - Triggering immediate emergency!');
            handleImmediateEmergency();
            shakeCount.current = 0;
          }
        }
      }

      lastAcceleration.current = { x, y, z };
    };

    const handleImmediateEmergency = async () => {
      if (isProcessing.current) return;
      
      isProcessing.current = true;
      
      // Strong vibration feedback
      Vibration.vibrate([0, 500, 200, 500]);
      
      console.log('🚨 IMMEDIATE EMERGENCY ACTIVATED VIA SHAKE!');

      try {
        // IMMEDIATELY call emergency services (112)
        console.log('📞 Calling emergency services: 112');
        await Linking.openURL('tel:112');
        
        // IMMEDIATELY trigger emergency alert with location
        console.log('📍 Sending location to emergency contacts...');
        await triggerEmergency('shake', {
          shakeIntensity: 'high',
          acceleration: sensitivity,
          timestamp: new Date().toISOString(),
          immediate: true // Flag for immediate activation
        });

        // Show confirmation (but don't wait for user response)
        Alert.alert(
          '🚨 Emergency Activated!',
          'Emergency services called (112) and your location has been sent to emergency contacts.',
          [{ text: 'OK' }]
        );

        console.log('✅ Emergency activated successfully via shake');

      } catch (error) {
        console.error('Failed to activate emergency via shake:', error);
        Alert.alert(
          'Emergency Activated', 
          'Emergency mode activated. Some features may not work.',
          [{ text: 'OK' }]
        );
      } finally {
        isProcessing.current = false;
        shakeCount.current = 0;
      }
    };

    if (isShakeEnabled) {
      startShakeDetection();
    }

    return () => {
      isMounted = false;
      if (subscription) {
        subscription.remove();
      }
      if (shakeTimeout.current) {
        clearTimeout(shakeTimeout.current);
      }
    };
  }, [isShakeEnabled, sensitivity, cooldown, enabled, triggerEmergency]);

  const enableShakeDetection = () => {
    console.log('Shake detection enabled');
    setIsShakeEnabled(true);
  };

  const disableShakeDetection = () => {
    console.log('Shake detection disabled');
    setIsShakeEnabled(false);
  };

  const toggleShakeDetection = () => {
    setIsShakeEnabled(prev => {
      console.log('Shake detection toggled:', !prev);
      return !prev;
    });
  };

  return {
    isShakeEnabled,
    enableShakeDetection,
    disableShakeDetection,
    toggleShakeDetection,
  };
};
