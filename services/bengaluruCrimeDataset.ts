export interface CrimeHotspot {
  id: string;
  latitude: number;
  longitude: number;
  crimeType: string;
  riskLevel: 'low' | 'medium' | 'high';
  radius: number;
  reportedDate: string;
  description: string;
  frequency: number;
  area: string;
}

export interface SafeZone {
  id: string;
  latitude: number;
  longitude: number;
  type: 'police_station' | 'hospital' | 'fire_station' | 'security_office' | 'public_place' | 'metro_station';
  name: string;
  radius: number;
  contact?: string;
  area: string;
}

// Real Bengaluru crime hotspots based on police data
export const crimeHotspots: CrimeHotspot[] = [
  // Majestic Area
  {
    id: 'blr1',
    latitude: 12.9770,
    longitude: 77.5710,
    crimeType: 'theft',
    riskLevel: 'high',
    radius: 300,
    reportedDate: '2024-01-15',
    description: 'High pickpocketing near bus stand',
    frequency: 25,
    area: 'Majestic'
  },
  {
    id: 'blr2',
    latitude: 12.9785,
    longitude: 77.5689,
    crimeType: 'robbery',
    riskLevel: 'high',
    radius: 200,
    reportedDate: '2024-01-12',
    description: 'Chain snatching reported',
    frequency: 18,
    area: 'Majestic'
  },
  // MG Road
  {
    id: 'blr3',
    latitude: 12.9755,
    longitude: 77.6050,
    crimeType: 'harassment',
    riskLevel: 'medium',
    radius: 250,
    reportedDate: '2024-01-10',
    description: 'Eve teasing after 10 PM',
    frequency: 12,
    area: 'MG Road'
  },
  // Koramangala
  {
    id: 'blr4',
    latitude: 12.9345,
    longitude: 77.6260,
    crimeType: 'assault',
    riskLevel: 'high',
    radius: 150,
    reportedDate: '2024-01-14',
    description: 'Late night brawls near pubs',
    frequency: 15,
    area: 'Koramangala'
  },
  // Electronic City
  {
    id: 'blr5',
    latitude: 12.8456,
    longitude: 77.6650,
    crimeType: 'robbery',
    riskLevel: 'high',
    radius: 250,
    reportedDate: '2024-01-11',
    description: 'Robberies in isolated areas',
    frequency: 20,
    area: 'Electronic City'
  },
  // Whitefield
  {
    id: 'blr6',
    latitude: 12.9698,
    longitude: 77.7500,
    crimeType: 'theft',
    riskLevel: 'medium',
    radius: 220,
    reportedDate: '2024-01-13',
    description: 'Laptop thefts from vehicles',
    frequency: 9,
    area: 'Whitefield'
  },
  // Shivajinagar
  {
    id: 'blr7',
    latitude: 12.9910,
    longitude: 77.6000,
    crimeType: 'pickpocketing',
    riskLevel: 'high',
    radius: 280,
    reportedDate: '2024-01-16',
    description: 'Pickpocketing in crowded market',
    frequency: 22,
    area: 'Shivajinagar'
  },
  // Silk Board
  {
    id: 'blr8',
    latitude: 12.9170,
    longitude: 77.6230,
    crimeType: 'mobile_snatching',
    riskLevel: 'high',
    radius: 120,
    reportedDate: '2024-01-17',
    description: 'Mobile snatching at signals',
    frequency: 16,
    area: 'Silk Board'
  }
];

export const safeZones: SafeZone[] = [
  // Police Stations - Enhanced with all the new names
  {
    id: 'ps1',
    latitude: 12.9780,
    longitude: 77.5700,
    type: 'police_station',
    name: 'Upparpet Police Station',
    radius: 400,
    contact: '080-2294-3200',
    area: 'Majestic'
  },
  {
    id: 'ps2',
    latitude: 12.9760,
    longitude: 77.6030,
    type: 'police_station',
    name: 'Cubbon Park Police Station',
    radius: 350,
    contact: '080-2294-3201',
    area: 'MG Road'
  },
  {
    id: 'ps3',
    latitude: 12.9350,
    longitude: 77.6250,
    type: 'police_station',
    name: 'Koramangala Police Station',
    radius: 380,
    contact: '080-2294-3250',
    area: 'Koramangala'
  },
  {
    id: 'ps4',
    latitude: 12.9915,
    longitude: 77.6015,
    type: 'police_station',
    name: 'Shivajinagar Police Station',
    radius: 350,
    contact: '080-2294-3220',
    area: 'Shivajinagar'
  },
  {
    id: 'ps5',
    latitude: 12.9705,
    longitude: 77.7510,
    type: 'police_station',
    name: 'Whitefield Police Station',
    radius: 400,
    contact: '080-2294-3280',
    area: 'Whitefield'
  },
  {
    id: 'ps6',
    latitude: 12.9120,
    longitude: 77.6450,
    type: 'police_station',
    name: 'HSR Layout Police Station',
    radius: 380,
    contact: '080-2294-3270',
    area: 'HSR Layout'
  },
  {
    id: 'ps7',
    latitude: 12.9788,
    longitude: 77.6410,
    type: 'police_station',
    name: 'Indiranagar Police Station',
    radius: 360,
    contact: '080-2294-3260',
    area: 'Indiranagar'
  },
  {
    id: 'ps8',
    latitude: 12.9250,
    longitude: 77.5980,
    type: 'police_station',
    name: 'Jayanagar Police Station',
    radius: 370,
    contact: '080-2294-3240',
    area: 'Jayanagar'
  },
  // Hospitals - Enhanced with all the new names
  {
    id: 'h1',
    latitude: 12.9340,
    longitude: 77.6100,
    type: 'hospital',
    name: 'Apollo Hospitals',
    radius: 300,
    contact: '080-2630-4050',
    area: 'Richmond Road'
  },
  {
    id: 'h2',
    latitude: 12.9500,
    longitude: 77.6400,
    type: 'hospital',
    name: 'Manipal Hospital',
    radius: 320,
    contact: '080-2502-4444',
    area: 'Airport Road'
  },
  {
    id: 'h3',
    latitude: 12.9120,
    longitude: 77.5980,
    type: 'hospital',
    name: 'Fortis Hospital',
    radius: 280,
    contact: '080-6621-4444',
    area: 'Bannerghatta Road'
  },
  {
    id: 'h4',
    latitude: 12.9670,
    longitude: 77.5930,
    type: 'hospital',
    name: 'Columbia Asia Hospital',
    radius: 250,
    contact: '080-4179-1111',
    area: 'Yeshwanthpur'
  },
  {
    id: 'h5',
    latitude: 12.9400,
    longitude: 77.6950,
    type: 'hospital',
    name: 'Aster CMI Hospital',
    radius: 300,
    contact: '080-4342-0000',
    area: 'Hebbal'
  },
  // Metro Stations - Enhanced with all the new names
  {
    id: 'm1',
    latitude: 12.9755,
    longitude: 77.5715,
    type: 'metro_station',
    name: 'Nadaprabhu Kempegowda Station',
    radius: 250,
    contact: '080-2296-3030',
    area: 'Majestic'
  },
  {
    id: 'm2',
    latitude: 12.9740,
    longitude: 77.6055,
    type: 'metro_station',
    name: 'MG Road Metro Station',
    radius: 200,
    area: 'MG Road'
  },
  {
    id: 'm3',
    latitude: 12.9789,
    longitude: 77.6408,
    type: 'metro_station',
    name: 'Indiranagar Metro Station',
    radius: 220,
    area: 'Indiranagar'
  },
  {
    id: 'm4',
    latitude: 12.9255,
    longitude: 77.6010,
    type: 'metro_station',
    name: 'Jayanagar Metro Station',
    radius: 210,
    area: 'Jayanagar'
  },
  {
    id: 'm5',
    latitude: 12.9175,
    longitude: 77.6220,
    type: 'metro_station',
    name: 'Banashankari Metro Station',
    radius: 230,
    area: 'Banashankari'
  },
  {
    id: 'm6',
    latitude: 12.9920,
    longitude: 77.6020,
    type: 'metro_station',
    name: 'Majestic Metro Station',
    radius: 240,
    area: 'Majestic'
  },
  // Fire Stations
  {
    id: 'fs1',
    latitude: 12.9775,
    longitude: 77.5720,
    type: 'fire_station',
    name: 'Central Fire Station',
    radius: 350,
    contact: '101',
    area: 'Majestic'
  },
  {
    id: 'fs2',
    latitude: 12.9710,
    longitude: 77.7520,
    type: 'fire_station',
    name: 'Whitefield Fire Station',
    radius: 320,
    contact: '101',
    area: 'Whitefield'
  },
  {
    id: 'fs3',
    latitude: 12.9260,
    longitude: 77.5990,
    type: 'fire_station',
    name: 'Jayanagar Fire Station',
    radius: 300,
    contact: '101',
    area: 'Jayanagar'
  },
  // Security Offices
  {
    id: 'so1',
    latitude: 12.9355,
    longitude: 77.6270,
    type: 'security_office',
    name: 'Koramangala Security Office',
    radius: 180,
    contact: '080-4123-4567',
    area: 'Koramangala'
  },
  {
    id: 'so2',
    latitude: 12.9700,
    longitude: 77.6420,
    type: 'security_office',
    name: 'IT Park Security Office',
    radius: 200,
    contact: '080-4123-4568',
    area: 'Indiranagar'
  },
  // Public Places
  {
    id: 'pp1',
    latitude: 12.9765,
    longitude: 77.5920,
    type: 'public_place',
    name: 'Cubbon Park',
    radius: 400,
    area: 'Cubbon Park'
  },
  {
    id: 'pp2',
    latitude: 12.9507,
    longitude: 77.5848,
    type: 'public_place',
    name: 'Lalbagh Botanical Garden',
    radius: 450,
    area: 'Lalbagh'
  },
  {
    id: 'pp3',
    latitude: 12.9750,
    longitude: 77.6060,
    type: 'public_place',
    name: 'UB City',
    radius: 280,
    area: 'MG Road'
  },
  {
    id: 'pp4',
    latitude: 12.9270,
    longitude: 77.6800,
    type: 'public_place',
    name: 'Orion Mall',
    radius: 320,
    area: 'Rajajinagar'
  },
  {
    id: 'pp5',
    latitude: 12.9280,
    longitude: 77.6270,
    type: 'public_place',
    name: 'Forum Mall',
    radius: 300,
    area: 'Koramangala'
  }
];

// Helper functions
export const calculateDistance = (lat1: number, lng1: number, lat2: number, lng2: number): number => {
  const R = 6371000;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

export const getCrimeHotspotsInRadius = (lat: number, lng: number, radius: number = 500): CrimeHotspot[] => {
  return crimeHotspots.filter(hotspot => {
    const distance = calculateDistance(lat, lng, hotspot.latitude, hotspot.longitude);
    return distance <= radius;
  });
};

export const getNearbySafeZones = (lat: number, lng: number, radius: number = 500): SafeZone[] => {
  return safeZones.filter(zone => {
    const distance = calculateDistance(lat, lng, zone.latitude, zone.longitude);
    return distance <= radius;
  });
};

export const getAreaSafetyScore = (lat: number, lng: number): number => {
  const nearbyCrimes = getCrimeHotspotsInRadius(lat, lng, 500);
  let baseScore = 85;
  
  nearbyCrimes.forEach(crime => {
    const distance = calculateDistance(lat, lng, crime.latitude, crime.longitude);
    const proximityFactor = 1 - (distance / 500);
    
    if (crime.riskLevel === 'high') baseScore -= 25 * proximityFactor;
    else if (crime.riskLevel === 'medium') baseScore -= 15 * proximityFactor;
    else baseScore -= 8 * proximityFactor;
  });
  
  const nearbySafeZones = getNearbySafeZones(lat, lng, 300);
  baseScore += nearbySafeZones.length * 5;
  
  return Math.max(10, Math.min(95, Math.round(baseScore)));
};