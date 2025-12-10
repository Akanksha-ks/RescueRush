import { Audio } from 'expo-av';
import { useEffect, useRef, useState } from 'react';
import { Vibration } from 'react-native';

export const useSirenAlarm = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [sound, setSound] = useState<Audio.Sound>();
  const vibrationRef = useRef<number | undefined>(undefined); // Fixed this line

  useEffect(() => {
    return () => {
      if (sound) {
        sound.unloadAsync();
      }
      if (vibrationRef.current) {
        clearInterval(vibrationRef.current);
      }
      Vibration.cancel();
    };
  }, [sound]);

  const playSiren = async (sirenType: string) => {
    try {
      if (sound) {
        await sound.stopAsync();
        await sound.unloadAsync();
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: true,
        staysActiveInBackground: true,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });

      // For demo, we'll just simulate the siren
      // In production, you would load actual sound files
      console.log(`Playing ${sirenType} siren`);
      
      setIsPlaying(true);
      startVibration();

    } catch (error) {
      console.error('Siren play error:', error);
      throw error;
    }
  };

  const stopSiren = async () => {
    try {
      if (sound) {
        await sound.stopAsync();
        await sound.unloadAsync();
        setSound(undefined);
      }
      setIsPlaying(false);
      stopVibration();
    } catch (error) {
      console.error('Siren stop error:', error);
      throw error;
    }
  };

  const startVibration = () => {
    Vibration.vibrate([500, 500], true);
    
    vibrationRef.current = setInterval(() => {
      Vibration.vibrate(500);
    }, 1000);
  };

  const stopVibration = () => {
    Vibration.cancel();
    if (vibrationRef.current) {
      clearInterval(vibrationRef.current);
      vibrationRef.current = undefined;
    }
  };

  return {
    isPlaying,
    playSiren,
    stopSiren,
  };
};