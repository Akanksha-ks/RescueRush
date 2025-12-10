import * as SecureStore from 'expo-secure-store';

interface SecureStorage {
  setItem(key: string, value: any): Promise<void>;
  getItem(key: string): Promise<any>;
  removeItem(key: string): Promise<void>;
  clear(): Promise<void>;
}

// ✅ FIXED: Helper function outside the class
const isHtmlError = (value: string): boolean => {
  return (
    value.includes('<!DOCTYPE html>') ||
    value.includes('<html>') ||
    value.includes('</html>') ||
    value.includes('<head>') ||
    value.includes('<body>') ||
    value.includes('Error') ||
    value.includes('error') ||
    value.includes('Cannot') ||
    value.includes('failed')
  );
};

export const secureStorage: SecureStorage = {
  async setItem(key: string, value: any): Promise<void> {
    try {
      // ✅ FIXED: Don't store HTML error pages
      if (typeof value === 'string' && isHtmlError(value)) {
        console.error('⚠️ Attempting to store HTML error in secure storage for key:', key);
        return;
      }
      
      const stringValue = typeof value === 'string' ? value : JSON.stringify(value);
      await SecureStore.setItemAsync(key, stringValue);
    } catch (error) {
      console.error('Secure storage set error:', error);
    }
  },

  async getItem(key: string): Promise<any> {
    try {
      const value = await SecureStore.getItemAsync(key);
      if (value) {
        // ✅ FIXED: Check for HTML errors before parsing
        if (isHtmlError(value)) {
          console.error('🚨 HTML error found in secure storage for key:', key);
          // Remove the corrupted data
          await this.removeItem(key);
          return null;
        }
        
        try {
          return JSON.parse(value);
        } catch {
          return value;
        }
      }
      return null;
    } catch (error) {
      console.error('Secure storage get error:', error);
      return null;
    }
  },

  async removeItem(key: string): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(key);
    } catch (error) {
      console.error('Secure storage remove error:', error);
    }
  },

  async clear(): Promise<void> {
    try {
      // Clear common keys that might be corrupted
      const keys = ['userData', 'userToken', 'emergency_evidence'];
      for (const key of keys) {
        await this.removeItem(key);
      }
      console.log('✅ Secure storage cleared');
    } catch (error) {
      console.error('Secure storage clear error:', error);
    }
  },
};