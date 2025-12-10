import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react'; // Added useEffect
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import PoliceSirenAlarm from '../../components/PoliceSirenAlarm';
import ShakeDetector from '../../components/ShakeDetector';
import SOSButton from '../../components/SOSButton';
import { Colors } from '../../constants/Colors';
import { useEmergency } from '../../hooks/useEmergency';
import { useLocation } from '../../hooks/useLocation';
import { useShakeDetection } from '../../hooks/useShakeDetection';
import { notificationService } from '../../services/notifications'; // Added import

export default function HomeScreen() {
  const router = useRouter();
  const { location } = useLocation();
  const { triggerEmergency } = useEmergency();
  
  const { 
    isShakeEnabled, 
    toggleShakeDetection 
  } = useShakeDetection({
    sensitivity: 2.5,
    cooldown: 5000,
    enabled: true
  });
  
  const [isAlarmActive, setIsAlarmActive] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false); // Added state

  // 🔔 ADDED: Initialize notifications on app start
  useEffect(() => {
    const initializeApp = async () => {
      try {
        console.log('🚀 Initializing app services...');
        
        // Initialize notifications
        const notificationsInitialized = await notificationService.initialize();
        setNotificationsEnabled(notificationsInitialized);
        
        if (notificationsInitialized) {
          console.log('🔔 Notifications initialized successfully');
          
          // Setup notification listeners
          notificationService.setupNotificationListeners(
            (notification) => {
              console.log('📱 Notification received:', notification);
            },
            (response) => {
              console.log('👆 Notification response:', response);
            }
          );
        } else {
          console.log('🔕 Notifications not enabled');
        }
      } catch (error) {
        console.error('❌ Failed to initialize app services:', error);
      }
    };

    initializeApp();
  }, []);

  const quickActions = [
    {
      title: 'Emergency SOS',
      icon: 'alert-circle-outline',
      color: Colors.emergencyRed,
      onPress: () => router.push('/emergency'),
    },
    {
      title: 'Police Siren',
      icon: 'megaphone-outline',
      color: Colors.warningOrange,
      onPress: () => setIsAlarmActive(true),
    },
    {
      title: 'Fake Call',
      icon: 'call-outline',
      color: Colors.primaryBlue,
      onPress: () => router.push('/fake-call'),
    },
    {
      title: 'Safe Routes',
      icon: 'navigate-outline',
      color: Colors.successGreen,
      onPress: () => router.push('/routes'),
    },
  ];

  const handleSOSPress = async () => {
    try {
      await triggerEmergency('sos');
    } catch (error) {
      console.error('SOS activation failed:', error);
    }
  };

  const toggleShake = () => {
    toggleShakeDetection();
    Alert.alert(
      isShakeEnabled ? 'Shake Detection Disabled' : 'Shake Detection Enabled',
      isShakeEnabled 
        ? 'Shake to SOS feature is now off' 
        : 'Shake your phone vigorously 3 times to immediately call 112 and send your location to emergency contacts'
    );
  };

  // Test notification function (optional - for debugging)
  const testNotification = async () => {
    try {
      await notificationService.sendTestNotification();
    } catch (error) {
      console.error('Test notification failed:', error);
    }
  };

  return (
    <View style={styles.container}>
      {/* SHAKE DETECTOR - Triggers immediate emergency */}
      <ShakeDetector 
        sensitivity={2.5}
        cooldown={5000}
        enabled={isShakeEnabled}
      />
      
      <ScrollView style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>WomenRescueRush</Text>
          <Text style={styles.subtitle}>Your Safety Companion</Text>
        </View>

        {/* Location Status */}
        <View style={styles.statusCard}>
          <View style={styles.statusHeader}>
            <Ionicons name="location-outline" size={20} color={Colors.primaryBlue} />
            <Text style={styles.statusTitle}>Current Status</Text>
          </View>
          <Text style={styles.statusText}>
            📍 Location: {location ? 'Active' : 'Acquiring...'}
          </Text>
          <Text style={styles.statusText}>
            🎯 Shake Detection: <Text style={{ 
              color: isShakeEnabled ? Colors.successGreen : Colors.emergencyRed,
              fontWeight: 'bold'
            }}>
              {isShakeEnabled ? 'ACTIVE' : 'INACTIVE'}
            </Text>
          </Text>
          <Text style={styles.statusText}>
            🔔 Notifications: <Text style={{ 
              color: notificationsEnabled ? Colors.successGreen : Colors.warningOrange,
              fontWeight: 'bold'
            }}>
              {notificationsEnabled ? 'ENABLED' : 'SETTING UP...'}
            </Text>
          </Text>
          
          {/* Shake Detection Toggle */}
          <TouchableOpacity 
            style={[
              styles.shakeToggle,
              { backgroundColor: isShakeEnabled ? Colors.successGreen : Colors.gray }
            ]}
            onPress={toggleShake}
          >
            <Ionicons 
              name={isShakeEnabled ? "checkmark-circle" : "close-circle"} 
              size={24} 
              color={Colors.white} 
            />
            <Text style={styles.shakeToggleText}>
              {isShakeEnabled ? 'Shake SOS Enabled' : 'Shake SOS Disabled'}
            </Text>
            <Text style={styles.shakeToggleSubtext}>
              {isShakeEnabled 
                ? 'Shake phone 3 times to IMMEDIATELY call 112 & alert contacts' 
                : 'Tap to enable shake detection'
              }
            </Text>
          </TouchableOpacity>

          {/* Optional: Test Notification Button (remove in production) */}
          {__DEV__ && (
            <TouchableOpacity 
              style={[
                styles.testButton,
                { backgroundColor: Colors.primaryBlue }
              ]}
              onPress={testNotification}
            >
              <Ionicons name="notifications-outline" size={20} color={Colors.white} />
              <Text style={styles.testButtonText}>Test Notification</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Quick Actions */}
        <View style={styles.actionsGrid}>
          {quickActions.map((action, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.actionCard, { backgroundColor: action.color }]}
              onPress={action.onPress}
            >
              <Ionicons name={action.icon as any} size={32} color={Colors.white} />
              <Text style={styles.actionText}>{action.title}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Emergency Instructions */}
        <View style={styles.instructionsCard}>
          <Text style={styles.instructionsTitle}>Emergency Instructions</Text>
          
          <View style={styles.emergencyMethod}>
            <Ionicons name="phone-portrait-outline" size={20} color={Colors.emergencyRed} />
            <View style={styles.methodText}>
              <Text style={styles.methodTitle}>Shake Detection (IMMEDIATE)</Text>
              <Text style={styles.methodDescription}>
                Vigorously shake phone 3 times to immediately call 112 and send your location to emergency contacts
              </Text>
            </View>
          </View>

          <View style={styles.emergencyMethod}>
            <Ionicons name="alert-circle-outline" size={20} color={Colors.warningOrange} />
            <View style={styles.methodText}>
              <Text style={styles.methodTitle}>SOS Button</Text>
              <Text style={styles.methodDescription}>
                Press SOS button for confirmation dialog, or hold for 3 seconds for immediate activation
              </Text>
            </View>
          </View>

          <View style={styles.emergencyMethod}>
            <Ionicons name="megaphone-outline" size={20} color={Colors.primaryBlue} />
            <View style={styles.methodText}>
              <Text style={styles.methodTitle}>Police Siren</Text>
              <Text style={styles.methodDescription}>
                Activate loud siren to deter threats and draw attention
              </Text>
            </View>
          </View>

          <View style={styles.emergencyMethod}>
            <Ionicons name="call-outline" size={20} color={Colors.successGreen} />
            <View style={styles.methodText}>
              <Text style={styles.methodTitle}>Fake Call</Text>
              <Text style={styles.methodDescription}>
                Simulate incoming call to exit uncomfortable situations
              </Text>
            </View>
          </View>

          {isShakeEnabled && (
            <View style={styles.shakeHint}>
              <Ionicons name="information-circle" size={16} color={Colors.primaryBlue} />
              <Text style={styles.shakeHintText}>
                Shake detection is ACTIVE. Make 3 quick shakes to test emergency response.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* SOS Button */}
      <View style={styles.sosContainer}>
        <SOSButton onPress={handleSOSPress} onLongPress={handleSOSPress} />
      </View>

      {/* Police Siren Alarm Modal */}
      <PoliceSirenAlarm
        visible={isAlarmActive}
        onClose={() => setIsAlarmActive(false)}
      />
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
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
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
    marginTop: 5,
    opacity: 0.9,
  },
  statusCard: {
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
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
    color: Colors.darkGray,
  },
  statusText: {
    fontSize: 14,
    color: Colors.gray,
    marginBottom: 8,
  },
  shakeToggle: {
    marginTop: 15,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  shakeToggleText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    marginLeft: 8,
  },
  shakeToggleSubtext: {
    color: Colors.white,
    fontSize: 12,
    marginTop: 5,
    textAlign: 'center',
    opacity: 0.9,
    width: '100%',
  },
  testButton: {
    marginTop: 10,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  testButtonText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    padding: 15,
  },
  actionCard: {
    width: '48%',
    aspectRatio: 1,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  actionText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '600',
    marginTop: 10,
    textAlign: 'center',
  },
  instructionsCard: {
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
    marginBottom: 15,
  },
  emergencyMethod: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 15,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
  },
  methodText: {
    flex: 1,
    marginLeft: 12,
  },
  methodTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: Colors.darkGray,
    marginBottom: 4,
  },
  methodDescription: {
    fontSize: 12,
    color: Colors.gray,
    lineHeight: 16,
  },
  shakeHint: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.lightBlue,
    padding: 10,
    borderRadius: 8,
    marginTop: 10,
  },
  shakeHintText: {
    fontSize: 12,
    color: Colors.primaryBlue,
    marginLeft: 8,
    flex: 1,
  },
  sosContainer: {
    position: 'absolute',
    bottom: 30,
    alignSelf: 'center',
  },
});