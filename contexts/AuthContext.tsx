import React, { createContext, useContext, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { secureStorage } from '../services/secureStorage';
import { isValidName, isValidPassword, isValidPhone } from '../utils/validators';

interface EmergencyContact {
  _id: string;
  name: string;
  phone: string;
  email: string;
  relationship: string;
  priority: number;
  addedAt?: string;
}

interface User {
  _id: string;
  phone: string;
  name: string;
  email?: string;
  emergencyContacts: EmergencyContact[];
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (phone: string, password: string) => Promise<void>;
  register: (phone: string, password: string, name: string, email?: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (userData: Partial<User>) => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://rescuerush-backend.onrender.com/api';

  useEffect(() => {
    checkAuthStatus();
  }, []);

const checkAuthStatus = async () => {
  try {
    setIsLoading(true);
    
    const token = await secureStorage.getItem('userToken');
    const userData = await secureStorage.getItem('userData');
    
    console.log('🔐 Auth Check - Token exists:', !!token);
    console.log('🔐 Auth Check - User data exists:', !!userData);
    
    if (token && userData) {
      try {
        console.log('🔄 Verifying token with backend...');
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000);
        
        const response = await fetch(`${API_URL}/auth/check-auth`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
          signal: controller.signal
        });

        clearTimeout(timeoutId);

        if (response.ok) {
          const data = await response.json();
          console.log('🔍 Check-auth response:', JSON.stringify(data, null, 2)); // 👈 ADD THIS
          
          if (data.success) {
            let userData = data.user || data.data || data.result;
            
            if (userData) {
              const processedUser = {
                _id: userData._id || userData.id,
                phone: userData.phone,
                name: userData.name || '',
                email: userData.email || '',
                emergencyContacts: userData.emergencyContacts || [],
              };
              
              if (processedUser._id) {
                console.log('✅ Token verified, user authenticated');
                setUser(processedUser);
                return;
              }
            }
          }
        }
        console.log('❌ Token verification failed');
      } catch (error: any) {
        if (error.name === 'AbortError') {
          console.error('⏰ Token verification timeout');
        } else {
          console.error('❌ Token verification failed:', error);
        }
      }
      
      // If token verification fails, use stored user data
      try {
        const storedUser = JSON.parse(userData);
        if (storedUser && (storedUser._id || storedUser.id)) {
          console.log('📁 Using stored user data');
          // Ensure consistent structure
          setUser({
            _id: storedUser._id || storedUser.id,
            phone: storedUser.phone,
            name: storedUser.name || '',
            email: storedUser.email || '',
            emergencyContacts: storedUser.emergencyContacts || [],
          });
          return;
        }
      } catch (parseError) {
        console.error('❌ Failed to parse stored user data:', parseError);
      }
      
      // Clear invalid data
      await secureStorage.removeItem('userToken');
      await secureStorage.removeItem('userData');
      setUser(null);
    } else {
      console.log('🔐 No stored auth data found');
    }
  } catch (error) {
    console.error('❌ Auth check error:', error);
    await secureStorage.removeItem('userToken');
    await secureStorage.removeItem('userData');
    setUser(null);
  } finally {
    setIsLoading(false);
    console.log('🔐 Auth check completed');
  }
};
 const login = async (phone: string, password: string): Promise<void> => {
  try {
    if (!isValidPhone(phone)) {
      throw new Error('Please enter a valid 10-digit phone number');
    }

    if (!isValidPassword(password)) {
      throw new Error('Password must be at least 6 characters');
    }

    setIsLoading(true);

    console.log('🔄 Attempting login for:', phone);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        phone,
        password,
      }),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    console.log('📡 Login response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Login API error response:', errorText);
      throw new Error('Login failed: ' + (errorText || response.statusText));
    }

    const data = await response.json();
    console.log('✅ Login API success response:', JSON.stringify(data, null, 2)); // 👈 ADD THIS LINE

    if (!data.success) {
      throw new Error(data.error || 'Login failed');
    }

    // 👇 FLEXIBLE USER DATA HANDLING
    let userData = data.user;
    
    // If no user field, maybe the data itself is the user
    if (!userData && data._id) {
      userData = data;
    }
    
    // If still no user data, check for different field names
    if (!userData) {
      userData = data.data || data.result || data.userData;
    }

    console.log('🔍 Processed user data:', userData);

    if (!userData) {
      throw new Error('No user data received from server');
    }

    // Ensure we have the required fields
    const userToStore = {
      _id: userData._id || userData.id, // Try both _id and id
      phone: userData.phone,
      name: userData.name || '',
      email: userData.email || '',
      emergencyContacts: userData.emergencyContacts || [],
    };

    if (!userToStore._id) {
      console.error('❌ Missing user ID in response:', userData);
      throw new Error('Invalid user data received from server - missing ID');
    }

    await secureStorage.setItem('userToken', data.token);
    await secureStorage.setItem('userData', JSON.stringify(userToStore));
    
    setUser(userToStore);
    console.log('✅ User logged in successfully');

  } catch (error: any) {
    console.error('❌ Login error:', error);
    if (error.name === 'AbortError') {
      throw new Error('Login timeout. Please check your internet connection and try again.');
    }
    throw new Error(error.message || 'Login failed. Please try again.');
  } finally {
    setIsLoading(false);
  }
};
  const register = async (phone: string, password: string, name: string, email?: string): Promise<void> => {
    try {
      if (!isValidPhone(phone)) {
        throw new Error('Please enter a valid 10-digit phone number');
      }

      if (!isValidName(name)) {
        throw new Error('Name must be between 2-50 characters');
      }

      if (!isValidPassword(password)) {
        throw new Error('Password must be at least 6 characters long');
      }

      setIsLoading(true);

      console.log('🔄 Attempting registration for:', { phone, name, email });

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout

      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phone,
          password,
          name: name.trim(),
          email: email?.trim() || '',
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      console.log('📡 Register response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Register API error response:', errorText);
        throw new Error('Registration failed: ' + (errorText || response.statusText));
      }

      const data = await response.json();
      console.log('✅ Register API success response received');

      if (!data.success) {
        throw new Error(data.error || 'Registration failed');
      }

      Alert.alert('Success', 'Account created successfully! You can now login.');
      
    } catch (error: any) {
      console.error('❌ Registration error:', error);
      if (error.name === 'AbortError') {
        throw new Error('Registration timeout. Please check your internet connection and try again.');
      }
      throw new Error(error.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      setUser(null);
      await secureStorage.removeItem('userToken');
      await secureStorage.removeItem('userData');
      console.log('✅ User logged out successfully');
    } catch (error) {
      console.error('❌ Logout error:', error);
    }
  };

  const updateUser = (userData: Partial<User>) => {
    setUser(prev => {
      if (!prev) return null;
      
      const updatedUser = { ...prev, ...userData };
      
      // Update secureStorage
      secureStorage.setItem('userData', JSON.stringify(updatedUser));
      
      return updatedUser;
    });
  };

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};