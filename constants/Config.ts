import Constants from "expo-constants";

export const Config = {
  API_BASE_URL: "https://rescuerush-backend.onrender.com/api",

  SOS_COUNTDOWN: 5,
  SHAKE_SENSITIVITY: 1.8,
  SHAKE_COOLDOWN: 3000,

  LOCATION_UPDATE_INTERVAL: 5000,
  LOCATION_ACCURACY: "high" as const,

  MAX_AUDIO_RECORDING_TIME: 300000,
  EVIDENCE_UPLOAD_QUALITY: 0.7,

  PUSH_NOTIFICATION_TIMEOUT: 10000,

  FEATURES: {
    SHAKE_DETECTION: true,
    VOICE_DETECTION: true,
    AI_THREAT_ANALYSIS: true,
    AUTOMATIC_EVIDENCE: true,
    REAL_TIME_TRACKING: true,
    SAFE_ROUTE_NAVIGATION: true,
  },

  MAPS: {
    GOOGLE_MAPS_API_KEY: Constants.expoConfig?.extra?.GOOGLE_MAPS_API_KEY,
    MAPBOX_ACCESS_TOKEN: Constants.expoConfig?.extra?.MAPBOX_ACCESS_TOKEN,
    OPENROUTE_API_KEY: Constants.expoConfig?.extra?.OPENROUTE_API_KEY,

    GOOGLE_GEOCODE_API: "https://maps.googleapis.com/maps/api/geocode/json",
    MAPBOX_DIRECTIONS_API: "https://api.mapbox.com/directions/v5/mapbox/driving",
    OPENROUTE_DIRECTIONS_API: "https://api.openrouteservice.org/v2/directions/driving-car",

    MAX_ROUTE_DISTANCE: 50,
    SAFETY_RADIUS: 1000,
    CACHE_DURATION: 300000,
  },

  BENGALURU: {
    CENTER: { latitude: 12.9716, longitude: 77.5946 },
    BOUNDS: {
      north: 13.1, south: 12.75, east: 77.85, west: 77.35,
    },
    EMERGENCY_CONTACTS: {
      POLICE: "100",
      AMBULANCE: "108",
      WOMEN_HELPLINE: "1091",
      TRAFFIC_POLICE: "103",
      FIRE: "101",
    },
    POPULAR_AREAS: [
      { name: "MG Road", lat: 12.9755, lng: 77.6050 },
      { name: "Koramangala", lat: 12.9345, lng: 77.6260 },
      { name: "Whitefield", lat: 12.9698, lng: 77.7500 },
      { name: "Electronic City", lat: 12.8456, lng: 77.6650 },
      { name: "Majestic", lat: 12.9770, lng: 77.5710 },
      { name: "Indiranagar", lat: 12.9785, lng: 77.6405 },
      { name: "Jayanagar", lat: 12.9305, lng: 77.5835 },
      { name: "HSR Layout", lat: 12.9110, lng: 77.6460 },
      { name: "BTM Layout", lat: 12.9165, lng: 77.6105 },
      { name: "Marathahalli", lat: 12.9590, lng: 77.7010 },
    ],
  },
} as const;

export const EMERGENCY_CONFIG = {
  SOS_COUNTDOWN: Config.SOS_COUNTDOWN,
  SHAKE_SENSITIVITY: Config.SHAKE_SENSITIVITY,
  SHAKE_COOLDOWN: Config.SHAKE_COOLDOWN,
  LOCATION_UPDATE_INTERVAL: Config.LOCATION_UPDATE_INTERVAL,
  LOCATION_ACCURACY: Config.LOCATION_ACCURACY,
} as const;

export const MAPS_CONFIG = Config.MAPS;
export const BENGALURU_CONFIG = Config.BENGALURU;
export const FEATURE_CONFIG = Config.FEATURES;

export const isFeatureEnabled = (feature: keyof typeof Config.FEATURES) =>
  Config.FEATURES[feature];

export const getApiKey = (service: "GOOGLE_MAPS" | "MAPBOX" | "OPENROUTE") => {
  switch (service) {
    case "GOOGLE_MAPS":
      return Config.MAPS.GOOGLE_MAPS_API_KEY;
    case "MAPBOX":
      return Config.MAPS.MAPBOX_ACCESS_TOKEN;
    case "OPENROUTE":
      return Config.MAPS.OPENROUTE_API_KEY;
    default:
      return undefined;
  }
};

export const getEmergencyContact = (
  type: keyof typeof Config.BENGALURU.EMERGENCY_CONTACTS
) => Config.BENGALURU.EMERGENCY_CONTACTS[type];

export default Config;
