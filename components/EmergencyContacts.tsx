import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import React, { useState } from 'react';
import {
  Alert,
  FlatList,
  Linking,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Colors } from '../constants/Colors';

interface EmergencyContact {
  _id: string;
  name: string;
  phone: string;
  relationship: string;
  email: string;
  priority: number;
}

interface EmergencyContactsProps {
  contacts: EmergencyContact[];
  onContactsUpdate: (contacts: EmergencyContact[]) => void;
  onContactAdd: (contact: Omit<EmergencyContact, '_id' | 'priority'>) => Promise<void>;
  onContactRemove: (contactId: string) => Promise<void>;
  isLoading?: boolean;
}

export default function EmergencyContacts({ 
  contacts, 
  onContactsUpdate, 
  onContactAdd,
  onContactRemove,
  isLoading = false 
}: EmergencyContactsProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newContact, setNewContact] = useState({
    name: '',
    phone: '',
    relationship: '',
    email: '',
  });

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePhone = (phone: string) => {
    const phoneRegex = /^\+?[\d\s-()]{10,}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
  };

  const getCurrentLocation = async (): Promise<{
    address: string;
    googleMapsUrl: string;
    coordinates: string;
  }> => {
    try {
      // Request location permissions
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        return {
          address: 'Location permission denied',
          googleMapsUrl: '',
          coordinates: ''
        };
      }

      // Get current location
      let location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const latitude = location.coords.latitude;
      const longitude = location.coords.longitude;
      const coordinates = `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;

      // Create Google Maps URL
      const googleMapsUrl = `https://www.google.com/maps?q=${latitude},${longitude}&z=17`;

      // Reverse geocode to get address
      let geocode = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });

      let address = '';
      if (geocode.length > 0) {
        const addressData = geocode[0];
        const addressParts = [
          addressData.street,
          addressData.city,
          addressData.region,
          addressData.postalCode,
          addressData.country
        ].filter(Boolean);
        
        address = addressParts.join(', ');
      } else {
        address = `Coordinates: ${coordinates}`;
      }

      return {
        address,
        googleMapsUrl,
        coordinates
      };

    } catch (error) {
      console.error('Error getting location:', error);
      return {
        address: 'Unable to get current location',
        googleMapsUrl: '',
        coordinates: ''
      };
    }
  };

  const addContact = async () => {
    if (!newContact.name.trim() || !newContact.phone.trim() || !newContact.email.trim()) {
      Alert.alert('Error', 'Please enter name, phone number, and email');
      return;
    }

    if (!validatePhone(newContact.phone)) {
      Alert.alert('Error', 'Please enter a valid phone number');
      return;
    }

    if (!validateEmail(newContact.email)) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }

    try {
      await onContactAdd({
        name: newContact.name.trim(),
        phone: newContact.phone.trim(),
        relationship: newContact.relationship.trim() || 'Emergency Contact',
        email: newContact.email.trim(),
      });
      
      setNewContact({ name: '', phone: '', relationship: '', email: '' });
      setIsAdding(false);
    } catch (error) {
      Alert.alert('Error', 'Failed to add contact. Please try again.');
    }
  };

  const removeContact = (id: string) => {
    Alert.alert(
      'Remove Contact',
      'Are you sure you want to remove this emergency contact?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => onContactRemove(id),
        },
      ]
    );
  };

  const makePhoneCall = async (phone: string) => {
    try {
      const phoneNumber = phone.startsWith('+') ? phone : `+${phone}`;
      const url = `tel:${phoneNumber}`;
      
      const supported = await Linking.canOpenURL(url);
      
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Phone calls are not supported on this device');
      }
    } catch (error) {
      console.error('Error making phone call:', error);
      Alert.alert('Error', 'Failed to make phone call. Please try again.');
    }
  };

  const sendSMS = async (phone: string, name: string) => {
    try {
      const phoneNumber = phone.startsWith('+') ? phone : `+${phone}`;
      
      // Get current location with Google Maps link
      const locationData = await getCurrentLocation();
      
      // Emergency message for SMS with location and Google Maps link
      let emergencyMessage = `🚨 EMERGENCY: I need help immediately!\n\n`;
      
      if (locationData.googleMapsUrl) {
        emergencyMessage += `📍 My Location: ${locationData.address}\n`;
        emergencyMessage += `🗺️ Google Maps: ${locationData.googleMapsUrl}\n\n`;
      } else {
        emergencyMessage += `📍 Location: ${locationData.address}\n\n`;
      }
      
      emergencyMessage += `Please check on me. Sent via RescueRush.`;
      
      // URL with pre-filled message
      const url = `sms:${phoneNumber}?body=${encodeURIComponent(emergencyMessage)}`;
      
      const supported = await Linking.canOpenURL(url);
      
      if (supported) {
        await Linking.openURL(url);
      } else {
        // Fallback without message
        const fallbackUrl = `sms:${phoneNumber}`;
        await Linking.openURL(fallbackUrl);
      }
    } catch (error) {
      console.error('Error sending SMS:', error);
      Alert.alert('Error', 'Failed to send SMS. Please try again.');
    }
  };

  const sendEmail = async (email: string, name: string) => {
    try {
      // Get current location with Google Maps link
      const locationData = await getCurrentLocation();
      
      // Emergency subject and body for email with location and Google Maps link
      const emergencySubject = `🚨 EMERGENCY ALERT - RescueRush`;
      
      let emergencyBody = `I need immediate help!\n\n`;
      
      if (locationData.googleMapsUrl) {
        emergencyBody += `📍 My Current Location: ${locationData.address}\n`;
        emergencyBody += `🗺️ View on Google Maps: ${locationData.googleMapsUrl}\n`;
        emergencyBody += `📌 Coordinates: ${locationData.coordinates}\n\n`;
      } else {
        emergencyBody += `📍 Location: ${locationData.address}\n\n`;
      }
      
      emergencyBody += `This is an emergency alert sent through the RescueRush app. Please check on me as soon as possible.\n\n`;
      emergencyBody += `Time: ${new Date().toLocaleString()}\n\n`;
      emergencyBody += `Thank you,\n[Your Name]`;

      // URL with pre-filled subject and body
      const url = `mailto:${email}?subject=${encodeURIComponent(emergencySubject)}&body=${encodeURIComponent(emergencyBody)}`;
      
      const supported = await Linking.canOpenURL(url);
      
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Email is not supported on this device');
      }
    } catch (error) {
      console.error('Error sending email:', error);
      Alert.alert('Error', 'Failed to send email. Please try again.');
    }
  };

  const renderContact = ({ item }: { item: EmergencyContact }) => (
    <View style={styles.contactCard}>
      <View style={styles.contactInfo}>
        <View style={styles.contactHeader}>
          <Text style={styles.contactName}>{item.name}</Text>
          <View style={styles.priorityBadge}>
            <Text style={styles.priorityText}>#{item.priority}</Text>
          </View>
        </View>
        
        <Text style={styles.contactRelationship}>{item.relationship}</Text>
        
        {/* Contact info with action buttons aligned vertically */}
        <View style={styles.contactDetails}>
          {/* Phone Row */}
          <View style={styles.detailRow}>
            <View style={styles.detailInfo}>
              <Ionicons name="call-outline" size={16} color={Colors.gray} />
              <Text style={styles.contactPhone}>{item.phone}</Text>
            </View>
            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={styles.iconButton}
                onPress={() => makePhoneCall(item.phone)}
                disabled={isLoading}
              >
                <Ionicons name="call" size={18} color={Colors.primaryBlue} />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.iconButton}
                onPress={() => sendSMS(item.phone, item.name)}
                disabled={isLoading}
              >
                <Ionicons name="chatbubble-outline" size={18} color={Colors.successGreen} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Email Row */}
          <View style={styles.detailRow}>
            <View style={styles.detailInfo}>
              <Ionicons name="mail-outline" size={16} color={Colors.gray} />
              <Text style={styles.contactEmail}>{item.email}</Text>
            </View>
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => sendEmail(item.email, item.name)}
              disabled={isLoading}
            >
              <Ionicons name="mail" size={18} color={Colors.secondaryGreen} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
      
      <TouchableOpacity
        style={styles.removeButton}
        onPress={() => removeContact(item._id)}
        disabled={isLoading}
      >
        <Ionicons 
          name="trash-outline" 
          size={20} 
          color={isLoading ? Colors.gray : Colors.emergencyRed} 
        />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Emergency Contacts</Text>
        <Text style={styles.subtitle}>
          These contacts will be notified during emergencies. Tap icons to contact them with pre-filled emergency messages including your current location and Google Maps link.
        </Text>
      </View>

      {contacts.length > 0 ? (
        <FlatList
          data={contacts}
          renderItem={renderContact}
          keyExtractor={item => item._id}
          style={styles.contactsList}
          showsVerticalScrollIndicator={false}
          refreshing={isLoading}
        />
      ) : (
        <View style={styles.emptyState}>
          <Ionicons name="people-outline" size={64} color={Colors.gray} />
          <Text style={styles.emptyText}>No emergency contacts</Text>
          <Text style={styles.emptySubtext}>
            Add contacts to be notified during emergencies
          </Text>
        </View>
      )}

      {isAdding ? (
        <View style={styles.addForm}>
          <Text style={styles.formTitle}>Add Emergency Contact</Text>
          
          <TextInput
            style={styles.input}
            placeholder="Full Name *"
            value={newContact.name}
            onChangeText={text => setNewContact(prev => ({ ...prev, name: text }))}
            placeholderTextColor={Colors.gray}
            editable={!isLoading}
          />
          
          <TextInput
            style={styles.input}
            placeholder="Phone Number *"
            value={newContact.phone}
            onChangeText={text => setNewContact(prev => ({ ...prev, phone: text }))}
            keyboardType="phone-pad"
            placeholderTextColor={Colors.gray}
            editable={!isLoading}
          />
          
          <TextInput
            style={styles.input}
            placeholder="Email Address *"
            value={newContact.email}
            onChangeText={text => setNewContact(prev => ({ ...prev, email: text }))}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholderTextColor={Colors.gray}
            editable={!isLoading}
          />
          
          <TextInput
            style={styles.input}
            placeholder="Relationship (Optional)"
            value={newContact.relationship}
            onChangeText={text => setNewContact(prev => ({ ...prev, relationship: text }))}
            placeholderTextColor={Colors.gray}
            editable={!isLoading}
          />

          <View style={styles.formActions}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={() => setIsAdding(false)}
              disabled={isLoading}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.button, styles.saveButton, isLoading && styles.disabledButton]}
              onPress={addContact}
              disabled={isLoading}
            >
              <Text style={styles.saveButtonText}>
                {isLoading ? 'Saving...' : 'Save Contact'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <TouchableOpacity
          style={[styles.addButton, isLoading && styles.disabledButton]}
          onPress={() => setIsAdding(true)}
          disabled={isLoading}
        >
          <Ionicons name="add-circle" size={24} color={Colors.white} />
          <Text style={styles.addButtonText}>Add Emergency Contact</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    padding: 20,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.darkGray,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.gray,
    lineHeight: 20,
  },
  contactsList: {
    flex: 1,
    padding: 16,
  },
  contactCard: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  contactInfo: {
    flex: 1,
  },
  contactHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  contactName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.darkGray,
    flex: 1,
  },
  priorityBadge: {
    backgroundColor: Colors.lightGray,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  priorityText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.gray,
  },
  contactRelationship: {
    fontSize: 14,
    color: Colors.gray,
    marginBottom: 16,
    fontStyle: 'italic',
  },
  contactDetails: {
    gap: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  detailInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 8,
  },
  contactPhone: {
    fontSize: 14,
    color: Colors.primaryBlue,
    fontWeight: '500',
  },
  contactEmail: {
    fontSize: 14,
    color: Colors.secondaryGreen,
    fontWeight: '500',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  iconButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: Colors.lightGray,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 36,
    minHeight: 36,
  },
  removeButton: {
    padding: 4,
    alignSelf: 'flex-start',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.gray,
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: Colors.gray,
    textAlign: 'center',
    lineHeight: 20,
  },
  addForm: {
    backgroundColor: Colors.white,
    padding: 20,
    margin: 16,
    borderRadius: 12,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.darkGray,
    marginBottom: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.lightGray,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
    color: Colors.darkGray,
  },
  formActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  button: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: Colors.lightGray,
  },
  saveButton: {
    backgroundColor: Colors.primaryBlue,
  },
  disabledButton: {
    backgroundColor: Colors.gray,
    opacity: 0.6,
  },
  cancelButtonText: {
    color: Colors.gray,
    fontWeight: '600',
  },
  saveButtonText: {
    color: Colors.white,
    fontWeight: '600',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primaryBlue,
    margin: 16,
    padding: 16,
    borderRadius: 12,
  },
  addButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});