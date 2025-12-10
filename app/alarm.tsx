import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    Vibration,
    View,
} from 'react-native';
import { Colors } from '../constants/Colors';
import { useSirenAlarm } from '../hooks/useSirenAlarm';

export default function AlarmScreen() {
  const router = useRouter();
  const { playSiren, stopSiren, isPlaying } = useSirenAlarm();
  const [selectedSiren, setSelectedSiren] = useState<string | null>(null);

  const sirenTypes = [
    {
      id: 'police',
      name: 'Police Siren',
      description: 'Traditional police siren sound',
      icon: 'car-sport',
      color: Colors.emergencyRed,
    },
    {
      id: 'ambulance',
      name: 'Ambulance Siren',
      description: 'Emergency medical services siren',
      icon: 'medkit',
      color: Colors.warningOrange,
    },
    {
      id: 'emergency',
      name: 'Emergency Alarm',
      description: 'General emergency alert sound',
      icon: 'warning',
      color: Colors.primaryBlue,
    },
    {
      id: 'panic',
      name: 'Panic Alarm',
      description: 'Loud panic alarm to attract attention',
      icon: 'alert-circle',
      color: Colors.danger,
    },
  ];

  const handleSirenSelect = async (siren: any) => {
    if (isPlaying) {
      await stopSiren();
    }
    
    setSelectedSiren(siren.id);
    Vibration.vibrate(200);
    
    try {
      await playSiren(siren.id);
      Alert.alert(
        '🚨 Siren Activated',
        `${siren.name} is now playing. Use this to deter threats and attract attention.`,
        [{ text: 'OK' }]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to play siren');
    }
  };

  const handleStopSiren = async () => {
    await stopSiren();
    setSelectedSiren(null);
    Vibration.cancel();
  };

  const handleClose = () => {
    // Stop siren when closing
    if (isPlaying) {
      stopSiren();
    }
    // Use dismiss for modal navigation
    router.dismiss();
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.title}>Emergency Sirens</Text>
          <Text style={styles.subtitle}>
            Select a siren to deter threats and attract attention
          </Text>
        </View>

        <View style={styles.sirenGrid}>
          {sirenTypes.map((siren) => (
            <TouchableOpacity
              key={siren.id}
              style={[
                styles.sirenCard,
                { backgroundColor: siren.color },
                selectedSiren === siren.id && styles.sirenCardActive,
              ]}
              onPress={() => handleSirenSelect(siren)}
              disabled={isPlaying && selectedSiren !== siren.id}
            >
              <Ionicons name={siren.icon as any} size={40} color={Colors.white} />
              <Text style={styles.sirenName}>{siren.name}</Text>
              <Text style={styles.sirenDescription}>{siren.description}</Text>
              
              {selectedSiren === siren.id && isPlaying && (
                <View style={styles.playingIndicator}>
                  <Ionicons name="volume-high" size={16} color={Colors.white} />
                  <Text style={styles.playingText}>PLAYING</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {isPlaying && (
          <View style={styles.controlSection}>
            <Text style={styles.controlTitle}>Siren Active</Text>
            <Text style={styles.controlDescription}>
              The siren is playing loudly and phone is vibrating to attract attention
            </Text>
            
            <TouchableOpacity
              style={styles.stopButton}
              onPress={handleStopSiren}
            >
              <Ionicons name="stop-circle" size={24} color={Colors.white} />
              <Text style={styles.stopButtonText}>Stop Siren</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.instructions}>
          <Text style={styles.instructionsTitle}>How to Use:</Text>
          <Text style={styles.instruction}>• Select a siren type to activate</Text>
          <Text style={styles.instruction}>• Siren plays at maximum volume</Text>
          <Text style={styles.instruction}>• Phone vibrates continuously</Text>
          <Text style={styles.instruction}>• Use in genuine emergency situations</Text>
          <Text style={styles.instruction}>• Stop when help arrives or situation resolves</Text>
        </View>

        <View style={styles.warning}>
          <Ionicons name="warning" size={20} color={Colors.warningOrange} />
          <Text style={styles.warningText}>
            Use emergency sirens responsibly and only in genuine threatening situations
          </Text>
        </View>
      </ScrollView>

      <TouchableOpacity
        style={styles.closeButton}
        onPress={handleClose}
      >
        <Ionicons name="close" size={24} color={Colors.white} />
        <Text style={styles.closeButtonText}>Close</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    backgroundColor: Colors.emergencyRed,
    padding: 30,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.white,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: Colors.white,
    textAlign: 'center',
    marginTop: 8,
    opacity: 0.9,
  },
  sirenGrid: {
    padding: 20,
    gap: 16,
  },
  sirenCard: {
    padding: 20,
    borderRadius: 15,
    alignItems: 'center',
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  sirenCardActive: {
    transform: [{ scale: 1.02 }],
    shadowOpacity: 0.5,
  },
  sirenName: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 12,
    textAlign: 'center',
  },
  sirenDescription: {
    color: Colors.white,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 4,
    opacity: 0.9,
  },
  playingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 12,
  },
  playingText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 6,
  },
  controlSection: {
    backgroundColor: Colors.white,
    margin: 20,
    padding: 20,
    borderRadius: 15,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  controlTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.emergencyRed,
    marginBottom: 8,
  },
  controlDescription: {
    fontSize: 14,
    color: Colors.gray,
    lineHeight: 20,
    marginBottom: 20,
  },
  stopButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.emergencyRed,
    padding: 16,
    borderRadius: 12,
  },
  stopButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  instructions: {
    backgroundColor: Colors.white,
    margin: 20,
    padding: 20,
    borderRadius: 15,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  instructionsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.darkGray,
    marginBottom: 12,
  },
  instruction: {
    fontSize: 14,
    color: Colors.gray,
    marginBottom: 8,
    lineHeight: 20,
  },
  warning: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff3cd',
    margin: 20,
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: Colors.warningOrange,
  },
  warningText: {
    flex: 1,
    fontSize: 14,
    color: Colors.darkGray,
    marginLeft: 12,
    lineHeight: 18,
  },
  closeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.gray,
    margin: 20,
    padding: 16,
    borderRadius: 12,
  },
  closeButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});