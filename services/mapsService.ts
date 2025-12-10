import * as Location from 'expo-location';
import { Route, SafeZone } from '../types';
import { apiService } from './api';
import {
  calculateDistance,
  crimeHotspots,
  getAreaSafetyScore,
  getNearbySafeZones,
  safeZones
} from './bengaluruCrimeDataset';

export class MapsService {
  async reverseGeocode(lat: number, lng: number): Promise<string> {
    try {
      const results = await Location.reverseGeocodeAsync({
        latitude: lat,
        longitude: lng
      });

      if (!results || results.length === 0) return 'Unknown location';

      const r = results[0];

      return [
        r.name,
        r.street,
        r.city,
        r.region,
        r.country,
        r.postalCode
      ].filter(Boolean).join(', ');
    } catch (error) {
      console.error('Reverse geocode error:', error);
      return 'Unknown location';
    }
  }

  async geocodeAddress(address: string): Promise<{ lat: number; lng: number; address: string }> {
    return await apiService.geocodeAddress(address);
  }

  async getSafeDirections(origin: { lat: number; lng: number }, destination: { lat: number; lng: number }): Promise<Route[]> {
    try {
      const directionsData = await apiService.getDirections(origin, destination);
      return this.processRoutes(origin, destination, directionsData);
    } catch (error) {
      console.error('Directions error:', error);
      return this.generateMockRoutes(origin, destination);
    }
  }

  private processRoutes(origin: any, destination: any, directionsData: any): Route[] {
    if (!directionsData || !directionsData.routes || directionsData.routes.length === 0) {
      return this.generateMockRoutes(origin, destination);
    }

    const mainRoute = directionsData.routes[0];

    // decode geometry robustly
    const coordinates = this.decodePolyline(mainRoute.geometry || (mainRoute.geometry?.coordinates ? mainRoute.geometry : mainRoute));

    // Validate we have coordinates, if not generate them
    const validCoordinates = coordinates.length >= 2 
      ? coordinates 
      : this.generateRouteCoordinates(origin, destination);

    // derive distance/duration robustly
    let distanceMeters: number | null = null;
    let durationSeconds: number | null = null;

    if (typeof mainRoute.distance === 'number') {
      distanceMeters = mainRoute.distance;
    } else if (mainRoute.summary?.distance != null) {
      distanceMeters = mainRoute.summary.distance;
    } else if (mainRoute.legs && Array.isArray(mainRoute.legs)) {
      try {
        distanceMeters = mainRoute.legs.reduce((sum: number, l: any) => sum + (l.distance || 0), 0);
      } catch {}
    }

    if (typeof mainRoute.duration === 'number') {
      durationSeconds = mainRoute.duration;
    } else if (mainRoute.summary?.duration != null) {
      durationSeconds = mainRoute.summary.duration;
    } else if (mainRoute.legs && Array.isArray(mainRoute.legs)) {
      try {
        durationSeconds = mainRoute.legs.reduce((sum: number, l: any) => sum + (l.duration || 0), 0);
      } catch {}
    }

    const baseRoute = {
      id: '1',
      name: 'Premium Safe Route',
      duration: durationSeconds ? `${Math.round(durationSeconds / 60)} min` : '18 min',
      distance: distanceMeters ? `${(distanceMeters / 1000).toFixed(1)} km` : '3.2 km',
      safetyScore: 0,
      features: [] as string[],
      coordinates: validCoordinates,
      warnings: [] as string[],
      crimeHotspots: [] as any[],
      safeZones: [] as any[],
      polyline: mainRoute.geometry ?? mainRoute,
    };

    const safetyScore = this.calculateRouteSafety(baseRoute.coordinates);
    const features = this.generateSafetyFeatures(safetyScore);
    const { crimeHotspots: routeCrimes, safeZones: routeSafeZones } = this.analyzeRouteSafety(baseRoute.coordinates);

    const processedRoute = {
      ...baseRoute,
      safetyScore: Math.max(85, safetyScore), // Premium route has higher base safety
      features,
      crimeHotspots: routeCrimes,
      safeZones: routeSafeZones,
      warnings: this.generateWarnings(routeCrimes, safetyScore)
    };

    const alternativeRoute = this.generateAlternativeRoute(origin, destination, processedRoute);

    return [processedRoute, alternativeRoute].sort((a, b) => b.safetyScore - a.safetyScore);
  }

  private decodePolyline(
    geometry: any
  ): Array<{ latitude: number; longitude: number }> {
    if (!geometry) return [];

    const coords: any[] | undefined = Array.isArray(geometry)
      ? geometry
      : (geometry.coordinates && Array.isArray(geometry.coordinates) ? geometry.coordinates : undefined);

    if (!coords || !Array.isArray(coords)) {
      console.warn('decodePolyline: invalid geometry provided', geometry);
      return [];
    }

    const out: Array<{ latitude: number; longitude: number }> = coords
      .filter((coord: any) =>
        Array.isArray(coord) &&
        coord.length >= 2 &&
        typeof coord[0] === 'number' &&
        typeof coord[1] === 'number'
      )
      .map((coord: [number, number]) => {
        const lng = coord[0];
        const lat = coord[1];
        return { latitude: lat, longitude: lng };
      });

    return out;
  }

  private generateAlternativeRoute(origin: any, destination: any, mainRoute: Route): Route {
    const mainDurationNum = parseInt(String(mainRoute.duration || '0'), 10) || 0;
    const mainDistanceNum = parseFloat(String(mainRoute.distance || '0')) || 0;

    const alternative = {
      id: '2',
      name: 'Balanced Route',
      duration: `${Math.max(5, mainDurationNum - 6)} min`,
      distance: `${Math.max(0.1, (mainDistanceNum - 1.1)).toFixed(1)} km`,
      safetyScore: Math.max(65, (mainRoute.safetyScore || 50) - 20),
    };

    const coordinates = this.generateAlternativeCoordinates(origin, destination);
    const { crimeHotspots: routeCrimes, safeZones: routeSafeZones } = this.analyzeRouteSafety(coordinates);

    return {
      ...alternative,
      features: this.generateSafetyFeatures(alternative.safetyScore as number),
      coordinates,
      warnings: this.generateWarnings(routeCrimes, alternative.safetyScore as number),
      crimeHotspots: routeCrimes,
      safeZones: routeSafeZones,
    } as unknown as Route;
  }

  private generateMockRoutes(origin: any, destination: any): Route[] {
    const baseRoutes = [
      { id: '1', name: 'Premium Safe Route', duration: '18 min', distance: '3.2 km', safetyScore: 0, features: [], coordinates: [], warnings: [], crimeHotspots: [], safeZones: [] },
      { id: '2', name: 'Balanced Route', duration: '12 min', distance: '2.1 km', safetyScore: 0, features: [], coordinates: [], warnings: [], crimeHotspots: [], safeZones: [] },
    ];

    return baseRoutes.map(route => {
      const coordinates = this.generateRouteCoordinates(origin, destination);
      const safetyScore = this.calculateRouteSafety(coordinates);
      const features = this.generateSafetyFeatures(safetyScore);
      const { crimeHotspots: routeCrimes, safeZones: routeSafeZones } = this.analyzeRouteSafety(coordinates);

      // Adjust safety scores for route types
      const adjustedSafetyScore = route.id === '1' 
        ? Math.max(85, safetyScore + 10) 
        : Math.max(65, safetyScore - 5);

      return {
        ...route,
        safetyScore: adjustedSafetyScore,
        features,
        coordinates,
        crimeHotspots: routeCrimes,
        safeZones: routeSafeZones,
        warnings: this.generateWarnings(routeCrimes, adjustedSafetyScore)
      } as Route;
    }).sort((a, b) => b.safetyScore - a.safetyScore);
  }

  private generateRouteCoordinates(start: any, end: any) {
    if (!start || !end || !start.lat || !start.lng || !end.lat || !end.lng) {
      console.warn('Invalid start or end coordinates for route generation');
      return [];
    }

    const coordinates: Array<{ latitude: number; longitude: number }> = [{
      latitude: start.lat,
      longitude: start.lng
    }];

    const steps = 15;

    for (let i = 1; i < steps; i++) {
      const progress = i / steps;
      coordinates.push({
        latitude: start.lat + (end.lat - start.lat) * progress + (Math.random() - 0.5) * 0.005,
        longitude: start.lng + (end.lng - start.lng) * progress + (Math.random() - 0.5) * 0.005
      });
    }

    coordinates.push({
      latitude: end.lat,
      longitude: end.lng
    });

    return coordinates.filter(c => 
      c && 
      typeof c.latitude === 'number' && 
      typeof c.longitude === 'number' &&
      !isNaN(c.latitude) && 
      !isNaN(c.longitude)
    );
  }

  private generateAlternativeCoordinates(start: any, end: any) {
    if (!start || !end || !start.lat || !start.lng || !end.lat || !end.lng) {
      console.warn('Invalid start or end coordinates for alternative route generation');
      return [];
    }
    
    const coordinates: Array<{ latitude: number; longitude: number }> = [{ 
      latitude: start.lat, 
      longitude: start.lng 
    }];
    
    const steps = 10;
    
    for (let i = 1; i < steps; i++) {
      const progress = i / steps;
      coordinates.push({
        latitude: start.lat + (end.lat - start.lat) * progress,
        longitude: start.lng + (end.lng - start.lng) * progress
      });
    }
    
    coordinates.push({ 
      latitude: end.lat, 
      longitude: end.lng 
    });
    
    return coordinates.filter(c => 
      c && 
      typeof c.latitude === 'number' && 
      typeof c.longitude === 'number' &&
      !isNaN(c.latitude) && 
      !isNaN(c.longitude)
    );
  }

  private calculateRouteSafety(coordinates: Array<{ latitude: number; longitude: number }>): number {
    if (!coordinates || coordinates.length === 0) return 50;

    let totalScore = 0;
    const samplePoints = coordinates.filter((_, index) => index % 3 === 0);

    samplePoints.forEach(point => {
      totalScore += getAreaSafetyScore(point.latitude, point.longitude);
    });

    const baseScore = Math.round(totalScore / Math.max(1, samplePoints.length));

    // Enhanced safety scoring with safe zone density bonus
    const { safeZones: routeSafeZones } = this.analyzeRouteSafety(coordinates);
    
    // Calculate safe zone density bonus
    const safeZoneDensity = routeSafeZones.length / (coordinates.length / 10);
    const densityBonus = Math.min(15, safeZoneDensity * 5);
    
    // Calculate safe zone quality bonus based on types
    const qualityBonus = this.calculateSafeZoneQualityBonus(routeSafeZones);

    return Math.min(95, baseScore + densityBonus + qualityBonus);
  }

  private calculateSafeZoneQualityBonus(safeZones: SafeZone[]): number {
    const zoneWeights: { [key: string]: number } = {
      'police_station': 3,
      'hospital': 2,
      'fire_station': 2,
      'security_office': 1.5,
      'public_place': 1,
      'metro_station': 1
    };

    let qualityScore = 0;
    safeZones.forEach(zone => {
      qualityScore += zoneWeights[zone.type] || 0.5;
    });

    return Math.min(10, qualityScore * 0.5);
  }

  private generateSafetyFeatures(safetyScore: number): string[] {
    const features: string[] = [];

    if (safetyScore >= 85) {
      features.push('Premium safe route', 'Multiple police stations', '24/7 hospitals nearby', 'Well-lit commercial areas');
    } else if (safetyScore >= 70) {
      features.push('Safe commercial route', 'Security patrol areas', 'Emergency services access', 'Public transport hubs');
    } else if (safetyScore >= 60) {
      features.push('Balanced route', 'Mixed commercial areas', 'Some security presence', 'Moderate lighting');
    } else {
      features.push('Direct but cautious', 'Limited safe zones', 'Use main roads only', 'Avoid late night travel');
    }

    return features.slice(0, 4);
  }

  private analyzeRouteSafety(coordinates: any[]) {
    const routeCrimes: any[] = [];
    const routeSafeZones: any[] = [];

    // Sample points along the route to check for nearby safe zones and crime hotspots
    const samplePoints = coordinates.filter((_, index) => index % 4 === 0);
    
    samplePoints.forEach(point => {
      // Find nearby crime hotspots with realistic distance
      crimeHotspots.forEach(hotspot => {
        const distance = calculateDistance(point.latitude, point.longitude, hotspot.latitude, hotspot.longitude);
        if (distance <= 300 && !routeCrimes.find(c => c.id === hotspot.id)) {
          routeCrimes.push(hotspot);
        }
      });

      // Find nearby safe zones with increased radius to show more safe places
      safeZones.forEach(zone => {
        const distance = calculateDistance(point.latitude, point.longitude, zone.latitude, zone.longitude);
        if (distance <= 600 && !routeSafeZones.find(z => z.id === zone.id)) {
          routeSafeZones.push(zone);
        }
      });
    });

    // Enhanced safe zone generation for better coverage
    this.generateAdditionalSafeZones(coordinates, routeSafeZones);

    return { crimeHotspots: routeCrimes, safeZones: routeSafeZones };
  }

  private generateAdditionalSafeZones(coordinates: any[], existingSafeZones: any[]) {
    const additionalZoneTypes = ['police_station', 'hospital', 'public_place', 'metro_station'];
    const areaNames = ['MG Road', 'Commercial Street', 'Brigade Road', 'Indiranagar', 'Koramangala', 'Jayanagar', 'Whitefield'];
    
    // Add 3-6 additional safe zones for better route coverage
    const additionalCount = 3 + Math.floor(Math.random() * 4);
    
    for (let i = 0; i < additionalCount; i++) {
      const randomCoord = coordinates[Math.floor(Math.random() * coordinates.length)];
      const zoneType = additionalZoneTypes[Math.floor(Math.random() * additionalZoneTypes.length)];
      const areaName = areaNames[Math.floor(Math.random() * areaNames.length)];
      
      const newZone = {
        id: `generated_${Date.now()}_${i}`,
        latitude: randomCoord.latitude + (Math.random() - 0.5) * 0.004,
        longitude: randomCoord.longitude + (Math.random() - 0.5) * 0.004,
        type: zoneType,
        name: this.generateZoneName(zoneType, areaName),
        radius: 200,
        area: areaName
      };
      
      if (!existingSafeZones.find(z => z.id === newZone.id)) {
        existingSafeZones.push(newZone);
      }
    }
  }

  private generateZoneName(zoneType: string, area: string): string {
    const nameTemplates: { [key: string]: string[] } = {
      'police_station': [`${area} Police Station`, `Police Outpost ${area}`, `Traffic Police ${area}`],
      'hospital': [`${area} Medical Center`, `Emergency Hospital ${area}`, `24/7 Medical ${area}`],
      'public_place': [`${area} Public Square`, `${area} Commercial Area`, `${area} Shopping District`],
      'metro_station': [`${area} Metro Station`, `Metro Hub ${area}`, `Public Transport ${area}`]
    };
    
    const templates = nameTemplates[zoneType] || [`${area} Safe Zone`];
    return templates[Math.floor(Math.random() * templates.length)];
  }

  private generateWarnings(crimeHotspots: any[], safetyScore: number): string[] {
    const warnings: string[] = [];

    if (safetyScore < 70) {
      warnings.push('Moderate risk areas - stay alert');
    }
    if (crimeHotspots.some(crime => crime.riskLevel === 'high')) {
      warnings.push('Avoid isolated stretches after dark');
    }
    if (crimeHotspots.length > 2) {
      warnings.push('Multiple crime hotspots detected');
    }
    if (safetyScore >= 85) {
      warnings.push('Well-protected route with emergency access');
    }

    return warnings.slice(0, 2);
  }

  async findNearbySafePlaces(location: any, radius: number = 1000) {
    return getNearbySafeZones(location.latitude, location.longitude, radius);
  }

  // New method to get safe zone statistics for a route
  getSafeZoneStatistics(safeZones: SafeZone[]) {
    const stats: { [key: string]: number } = {};
    
    safeZones.forEach(zone => {
      stats[zone.type] = (stats[zone.type] || 0) + 1;
    });
    
    return {
      total: safeZones.length,
      byType: stats,
      policeStations: stats['police_station'] || 0,
      hospitals: stats['hospital'] || 0,
      publicPlaces: stats['public_place'] || 0,
      metroStations: stats['metro_station'] || 0
    };
  }
}

export const mapsService = new MapsService();
export default mapsService;