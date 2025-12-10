import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Colors } from '../../constants/Colors';
import { useAuth } from '../../contexts/AuthContext';

// Define the type for menu items with specific Ionicons names
type MenuItem = {
  title: string;
  icon: keyof typeof Ionicons.glyphMap; // This ensures only valid Ionicons names
  color: string;
  onPress: () => void;
};

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/(auth)/login');
          },
        },
      ]
    );
  };

  // Use valid Ionicons names with proper typing
  const menuItems: MenuItem[] = [
    {
      title: 'Emergency Contacts',
      icon: 'people', // ✅ Valid Ionicons name
      color: Colors.primaryBlue,
      onPress: () => router.push('/(tabs)/contacts'), // ✅ Navigate to existing contacts tab
    },
    {
      title: 'Safety Settings',
      icon: 'settings', // ✅ Valid Ionicons name
      color: Colors.warningOrange,
      onPress: () => Alert.alert('Coming Soon', 'Safety settings will be available soon'),
    },
    {
      title: 'Emergency History',
      icon: 'time', // ✅ Valid Ionicons name
      color: Colors.successGreen,
      onPress: () => router.push('/(tabs)/history'), // ✅ Navigate to existing history tab
    },
    {
      title: 'Privacy & Security',
      icon: 'lock-closed', // ✅ Valid Ionicons name
      color: Colors.gray,
      onPress: () => Alert.alert('Coming Soon', 'Privacy settings will be available soon'),
    },
  ];

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={40} color={Colors.white} />
          </View>
          <Text style={styles.userName}>{user?.name || 'User'}</Text>
          <Text style={styles.userPhone}>{user?.phone}</Text>
          <Text style={styles.memberSince}>
            Emergency Contacts: {user?.emergencyContacts?.length || 0}
          </Text>
        </View>

        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>0</Text>
            <Text style={styles.statLabel}>Emergencies</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>100%</Text>
            <Text style={styles.statLabel}>Ready</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>24/7</Text>
            <Text style={styles.statLabel}>Protected</Text>
          </View>
        </View>

        {/* Menu Items */}
        <View style={styles.menuContainer}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.menuItem}
              onPress={item.onPress}
            >
              <View style={[styles.menuIcon, { backgroundColor: item.color }]}>
                <Ionicons name={item.icon} size={20} color={Colors.white} />
              </View>
              <Text style={styles.menuText}>{item.title}</Text>
              <Ionicons name="chevron-forward" size={20} color={Colors.gray} />
            </TouchableOpacity>
          ))}
        </View>

        {/* App Info */}
        <View style={styles.infoContainer}>
          <Text style={styles.infoTitle}>WomenRescueRush</Text>
          <Text style={styles.infoVersion}>Version 1.0.0</Text>
          <Text style={styles.infoDescription}>
            Your safety companion for emergency situations
          </Text>
        </View>
      </ScrollView>

      {/* Logout Button */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Ionicons name="log-out" size={20} color={Colors.emergencyRed} />
        <Text style={styles.logoutText}>Logout</Text>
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
  profileHeader: {
    backgroundColor: Colors.white,
    padding: 30,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primaryBlue,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.darkGray,
    marginBottom: 4,
  },
  userPhone: {
    fontSize: 16,
    color: Colors.gray,
    marginBottom: 8,
  },
  memberSince: {
    fontSize: 14,
    color: Colors.gray,
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    padding: 20,
    marginTop: 1,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.emergencyRed,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.gray,
  },
  menuContainer: {
    backgroundColor: Colors.white,
    marginTop: 20,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
  },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  menuText: {
    flex: 1,
    fontSize: 16,
    color: Colors.darkGray,
  },
  infoContainer: {
    backgroundColor: Colors.white,
    padding: 20,
    marginTop: 20,
    alignItems: 'center',
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.darkGray,
    marginBottom: 4,
  },
  infoVersion: {
    fontSize: 14,
    color: Colors.gray,
    marginBottom: 8,
  },
  infoDescription: {
    fontSize: 12,
    color: Colors.gray,
    textAlign: 'center',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
    padding: 16,
    margin: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.emergencyRed,
  },
  logoutText: {
    color: Colors.emergencyRed,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});