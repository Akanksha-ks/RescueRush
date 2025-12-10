import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import EmergencyContacts from '../../components/EmergencyContacts';
import { Colors } from '../../constants/Colors';
import { useAuth } from '../../contexts/AuthContext';
import { apiService } from '../../services/api';

interface EmergencyContact {
  _id: string;
  name: string;
  phone: string;
  relationship: string;
  email: string;
  priority: number;
}

export default function ContactsScreen() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Debug: Log user object to see what's available
  React.useEffect(() => {
    console.log('🔍 Current User:', user);
    console.log('🔍 User ID:', user?._id);
    console.log('🔍 Is Authenticated:', isAuthenticated);
  }, [user, isAuthenticated]);

  useEffect(() => {
    if (user && user._id) {
      loadContacts();
    } else {
      setContacts([]); // Clear contacts if no user
    }
  }, [user]);

  const loadContacts = async () => {
    if (!user?._id) {
      console.log('No user ID found');
      setContacts([]);
      return;
    }

    try {
      setIsLoading(true);
      console.log('Loading contacts for user:', user._id);
      const response = await apiService.getEmergencyContacts(user._id);
      setContacts(response.contacts || []);
    } catch (error: any) {
      console.error('Error loading contacts:', error);
      Alert.alert('Error', 'Failed to load emergency contacts');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddContact = async (contactData: Omit<EmergencyContact, '_id' | 'priority'>) => {
    if (!user?._id) {
      Alert.alert('Error', 'Please login to add emergency contacts');
      return;
    }

    try {
      setIsLoading(true);
      const response = await apiService.addEmergencyContact(user._id, contactData);
      
      if (response.success && response.contact) {
        setContacts(prev => [...prev, response.contact]);
        Alert.alert('Success', 'Contact added successfully');
      } else {
        throw new Error('Failed to add contact');
      }
    } catch (error: any) {
      console.error('Error adding contact:', error);
      Alert.alert('Error', error.message || 'Failed to add contact');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveContact = async (contactId: string) => {
    if (!user?._id) {
      Alert.alert('Error', 'Please login to manage emergency contacts');
      return;
    }

    try {
      setIsLoading(true);
      const response = await apiService.removeEmergencyContact(user._id, contactId);
      
      if (response.success) {
        setContacts(prev => prev.filter(contact => contact._id !== contactId));
        Alert.alert('Success', 'Contact removed successfully');
      } else {
        throw new Error('Failed to remove contact');
      }
    } catch (error: any) {
      console.error('Error removing contact:', error);
      Alert.alert('Error', error.message || 'Failed to remove contact');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const handleContactsUpdate = (updatedContacts: EmergencyContact[]) => {
    setContacts(updatedContacts);
  };

  // Show loading while checking auth
  if (authLoading) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text>Loading...</Text>
        </View>
      </View>
    );
  }

  // Show message if not properly authenticated
  if (!isAuthenticated || !user?._id) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyState}>
          <Ionicons name="person-outline" size={64} color={Colors.gray} />
          <Text style={styles.emptyText}>Please Login</Text>
          <Text style={styles.emptySubtext}>
            You need to be logged in to manage emergency contacts
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Emergency Contacts List Only - No Quick Actions Section */}
      <EmergencyContacts
        contacts={contacts}
        onContactsUpdate={handleContactsUpdate}
        onContactAdd={handleAddContact}
        onContactRemove={handleRemoveContact}
        isLoading={isLoading}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
});