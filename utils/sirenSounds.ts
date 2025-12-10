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
    // Audio configuration would go here
    console.log('Audio configured for emergency sounds');
  } catch (error) {
    console.error('Audio configuration error:', error);
  }
};

export default SirenSounds;