import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Alert } from 'react-native';
import { apiService } from './api';
import { secureStorage } from './secureStorage';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,   // shows alert/banner
    shouldShowList: true,     // shows in notification tray
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});


export class NotificationService {
  private expoPushToken: string | null = null;

  // Initialize notifications and register device
  async initialize(): Promise<boolean> {
    try {
      // Request permissions
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      
      if (finalStatus !== 'granted') {
        Alert.alert('Notifications Required', 'Please enable notifications for emergency alerts');
        return false;
      }

      // Get push token
      if (Device.isDevice) {
        const token = await Notifications.getExpoPushTokenAsync({
          projectId: '5ecbe871-7c42-4e5a-a632-aed27c105aa4', // Add your Expo project ID
        });
        this.expoPushToken = token.data;
        
        // Save token to backend for emergency notifications
        await this.registerPushToken(this.expoPushToken);
        
        console.log('Push token registered:', this.expoPushToken);
      } else {
        console.log('Must use physical device for push notifications');
      }

      return true;
    } catch (error) {
      console.error('Notification initialization error:', error);
      return false;
    }
  }

  // Register push token with backend
  private async registerPushToken(token: string) {
    try {
      const userData = await secureStorage.getItem('userData');
      if (userData && userData.id) {
        await apiService.updatePushToken(userData.id, token);
      }
    } catch (error) {
      console.error('Failed to register push token:', error);
    }
  }

  // Send emergency alert notification to user's contacts
  async sendEmergencyPushToContacts(
    contacts: any[],
    userName: string,
    location: { latitude: number; longitude: number; address?: string }
  ): Promise<void> {
    try {
      const locationText = location.address || 
        `Location: ${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`;

      // Send to backend to push to all contacts
      await apiService.sendEmergencyPushNotification({
        contacts,
        title: '🚨 EMERGENCY ALERT',
        message: `${userName} needs help! ${locationText}`,
        data: {
          type: 'emergency',
          userName,
          location,
          timestamp: new Date().toISOString()
        }
      });

    } catch (error) {
      console.error('Emergency push notification error:', error);
      // Fallback to local notifications
      await this.sendEmergencyAlert(userName, location);
    }
  }

  // Send emergency alert notification (local)
  async sendEmergencyAlert(
    userName: string,
    location: { latitude: number; longitude: number; address?: string }
  ): Promise<void> {
    try {
      const locationText = location.address || 
        `Location: ${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`;

      await Notifications.scheduleNotificationAsync({
        content: {
          title: '🚨 EMERGENCY ALERT',
          body: `${userName} needs help! ${locationText}`,
          data: { 
            type: 'emergency',
            location,
            timestamp: new Date().toISOString()
          },
          sound: true,
          priority: 'max',
        },
        trigger: null,
      });

    } catch (error) {
      console.error('Emergency alert notification error:', error);
    }
  }

  // Send safety check notification
  async sendSafetyCheck(): Promise<void> {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Safety Check',
          body: 'Are you safe? Please confirm your safety status.',
          data: { type: 'safety_check' },
          sound: true,
        },
        trigger: null,
      });
    } catch (error) {
      console.error('Safety check notification error:', error);
    }
  }

  // Send fake call notification - FIXED TYPE ERROR
  async sendFakeCallNotification(contactName: string): Promise<void> {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: `📞 Incoming Call - ${contactName}`,
          body: 'Tap to answer the fake call',
          data: { type: 'fake_call', contactName },
          sound: true,
        },
        trigger: { 
          type: 'timeInterval', // ADDED MISSING TYPE PROPERTY
          seconds: 2 
        } as Notifications.TimeIntervalTriggerInput,
      });
    } catch (error) {
      console.error('Fake call notification error:', error);
    }
  }

  // Send siren activation notification
  async sendSirenActivated(sirenType: string): Promise<void> {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '🚨 Siren Activated',
          body: `${sirenType} siren is now active`,
          data: { type: 'siren', sirenType },
          sound: false, // Siren is already making sound
        },
        trigger: null,
      });
    } catch (error) {
      console.error('Siren notification error:', error);
    }
  }

  // Send location update notification
  async sendLocationUpdate(location: any): Promise<void> {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '📍 Location Shared',
          body: 'Your location is being shared with emergency contacts',
          data: { type: 'location_update', location },
          sound: false,
        },
        trigger: null,
      });
    } catch (error) {
      console.error('Location update notification error:', error);
    }
  }

  // Send evidence captured notification
  async sendEvidenceCaptured(type: 'audio' | 'photo' | 'video'): Promise<void> {
    try {
      const messages = {
        audio: 'Audio evidence recorded',
        photo: 'Photo evidence captured',
        video: 'Video evidence recorded'
      };

      await Notifications.scheduleNotificationAsync({
        content: {
          title: '📸 Evidence Captured',
          body: messages[type],
          data: { type: 'evidence', evidenceType: type },
          sound: false,
        },
        trigger: null,
      });
    } catch (error) {
      console.error('Evidence notification error:', error);
    }
  }

  // Send test notification
  async sendTestNotification(): Promise<void> {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Test Notification',
          body: 'This is a test notification from WomenRescueRush',
          data: { type: 'test' },
          sound: true,
        },
        trigger: null,
      });
      
      Alert.alert('Success', 'Test notification sent!');
    } catch (error) {
      console.error('Test notification error:', error);
      Alert.alert('Error', 'Failed to send test notification');
    }
  }

  // Send immediate emergency notification (for shake/SOS)
  async sendImmediateEmergencyNotification(
    userName: string,
    location: { latitude: number; longitude: number; address?: string }
  ): Promise<void> {
    try {
      const locationText = location.address || 
        `Location: ${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`;

      await Notifications.scheduleNotificationAsync({
        content: {
          title: '🚨 EMERGENCY ACTIVATED',
          body: `Emergency mode activated for ${userName}. Location: ${locationText}`,
          data: { 
            type: 'emergency_activated',
            userName,
            location,
            timestamp: new Date().toISOString()
          },
          sound: true,
          priority: 'max',
        },
        trigger: null,
      });
    } catch (error) {
      console.error('Immediate emergency notification error:', error);
    }
  }

  // Setup notification listeners
  setupNotificationListeners(
    onNotificationReceived?: (notification: Notifications.Notification) => void,
    onNotificationResponse?: (response: Notifications.NotificationResponse) => void
  ): () => void {
    // Notification received while app is foregrounded
    const receivedSubscription = Notifications.addNotificationReceivedListener(notification => {
      console.log('Notification received:', notification);
      if (onNotificationReceived) {
        onNotificationReceived(notification);
      }
    });

    // Notification response received
    const responseSubscription = Notifications.addNotificationResponseReceivedListener(response => {
      console.log('Notification response:', response);
      if (onNotificationResponse) {
        onNotificationResponse(response);
      }
    });

    return () => {
      receivedSubscription.remove();
      responseSubscription.remove();
    };
  }

  // Cancel all notifications
  async cancelAllNotifications(): Promise<void> {
    await Notifications.cancelAllScheduledNotificationsAsync();
  }

  // Get notification permissions status
  async getPermissionsStatus(): Promise<Notifications.PermissionStatus> {
    const { status } = await Notifications.getPermissionsAsync();
    return status;
  }

  // Check if notifications are enabled
  async areNotificationsEnabled(): Promise<boolean> {
    const status = await this.getPermissionsStatus();
    return status === 'granted';
  }

  // Get expo push token
  getExpoPushToken(): string | null {
    return this.expoPushToken;
  }
}

// Create singleton instance
export const notificationService = new NotificationService();
export default notificationService;