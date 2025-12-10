import { Ionicons } from '@expo/vector-icons';
import React, { useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Pressable,
  StyleSheet,
  Text,
  Vibration
} from 'react-native';
import { Colors } from '../constants/Colors';

interface SOSButtonProps {
  onPress: () => void;
  onLongPress?: () => void;
}

export default function SOSButton({ onPress, onLongPress }: SOSButtonProps) {
  const [isPressed, setIsPressed] = useState(false);
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, []);

  const handlePressIn = () => {
    setIsPressed(true);
    Animated.spring(scaleAnim, {
      toValue: 0.9,
      useNativeDriver: true,
    }).start();
    
    Vibration.vibrate(50);
  };

  const handlePressOut = () => {
    setIsPressed(false);
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const handlePress = () => {
    Vibration.vibrate(100);
    Alert.alert(
      'Emergency SOS',
      'Are you sure you want to activate emergency mode?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'ACTIVATE SOS',
          onPress: onPress,
          style: 'destructive',
        },
      ]
    );
  };

  const handleLongPress = () => {
    Vibration.vibrate(300);
    if (onLongPress) {
      onLongPress();
    } else {
      handlePress();
    }
  };

  return (
    <Animated.View 
      style={[
        styles.container,
        { 
          transform: [{ scale: scaleAnim }],
          shadowOpacity: isPressed ? 0.6 : 0.4,
        }
      ]}
    >
      <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
        <Pressable
          style={[
            styles.sosButton,
            isPressed && styles.sosButtonPressed
          ]}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          onPress={handlePress}
          onLongPress={handleLongPress}
          delayLongPress={1000}
        >
          <Ionicons name="alert-circle" size={40} color={Colors.white} />
          <Text style={styles.sosText}>SOS</Text>
          <Text style={styles.holdText}>Hold for 3s</Text>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    shadowColor: Colors.emergencyRed,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 16,
    elevation: 12,
  },
  sosButton: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: Colors.emergencyRed,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 6,
    borderColor: Colors.white,
  },
  sosButtonPressed: {
    backgroundColor: '#d9364f',
    transform: [{ scale: 0.95 }],
  },
  sosText: {
    color: Colors.white,
    fontSize: 20,
    fontWeight: 'bold',
    letterSpacing: 2,
    marginTop: 5,
  },
  holdText: {
    color: Colors.white,
    fontSize: 10,
    opacity: 0.8,
    marginTop: 2,
  },
});