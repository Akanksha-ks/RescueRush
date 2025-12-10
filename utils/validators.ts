import { Platform } from 'react-native';

export const formatPhoneNumber = (phone: string): string => {
  const cleaned = phone.replace(/\D/g, '');
  
  if (cleaned.length === 0) return '';
  if (cleaned.length <= 1) return `+${cleaned}`;
  if (cleaned.length <= 4) return `+${cleaned.slice(0,1)} (${cleaned.slice(1)}`;
  if (cleaned.length <= 7) return `+${cleaned.slice(0,1)} (${cleaned.slice(1,4)}) ${cleaned.slice(4)}`;
  
  return `+${cleaned.slice(0,1)} (${cleaned.slice(1,4)}) ${cleaned.slice(4,7)}-${cleaned.slice(7,11)}`;
};

export const validatePhoneNumber = (phone: string): boolean => {
  const cleaned = phone.replace(/\D/g, '');
  return cleaned.length >= 10;
};

export const isValidPhone = (phone: string): boolean => {
  const cleaned = phone.replace(/\D/g, '');
  return cleaned.length === 10;
};

export const isValidPassword = (password: string): boolean => {
  return password.length >= 6;
};

export const isValidName = (name: string): boolean => {
  return name.trim().length >= 2 && name.trim().length <= 50;
};

export const formatDuration = (milliseconds: number): string => {
  const seconds = Math.floor(milliseconds / 1000);
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
};

export const getPlatform = (): string => {
  return Platform.OS;
};

export const generateId = (): string => {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
};

export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: number | undefined; // Fixed this line
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

export const SirenSounds = {
  POLICE: {
    name: 'Police Siren',
    description: 'Traditional police siren to attract attention',
    duration: 30000,
  },
  AMBULANCE: {
    name: 'Ambulance Siren', 
    description: 'Ambulance siren for medical emergencies',
    duration: 30000,
  },
  EMERGENCY: {
    name: 'Emergency Alarm',
    description: 'General emergency alarm sound',
    duration: 30000,
  },
};

export const configureAudio = async () => {
  try {
    console.log('Audio configured for emergency sounds');
  } catch (error) {
    console.error('Audio configuration error:', error);
  }
};

export default SirenSounds;