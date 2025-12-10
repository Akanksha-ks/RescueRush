import React, { useEffect, useRef } from 'react';
import {
  Dimensions,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MapView, { Circle, Marker, Polyline } from 'react-native-maps';
import { Colors } from '../constants/Colors';
import { CrimeHotspot, Location, Route, SafeZone } from '../types';

const { width } = Dimensions.get('window');

interface SafeRouteMapProps {
  currentLocation: Location | null;
  destination: Location | null | { latitude: number; longitude: number } | null;
  routes?: Route[];              // all returned routes
  selectedRoute: Route | null;   // currently chosen route
  onMapReady?: () => void;
}

export default function SafeRouteMap({
  currentLocation,
  destination,
  routes = [],
  selectedRoute,
  onMapReady,
}: SafeRouteMapProps) {
  const mapRef = useRef<MapView | null>(null);

  if (!currentLocation) {
    return (
      <View style={styles.container}>
        <View style={styles.placeholder}>
          <Text style={styles.placeholderText}>Getting your location in Bengaluru...</Text>
        </View>
      </View>
    );
  }

  // Helper: sanitize coords array
  const sanitizeCoords = (coords?: Array<{ latitude: number; longitude: number }>) =>
    (coords || []).filter(c =>
      c &&
      typeof c.latitude === 'number' &&
      typeof c.longitude === 'number' &&
      !isNaN(c.latitude) &&
      !isNaN(c.longitude)
    );

  // Fit map to a set of coordinates (selected route first, else current+destination)
  const fitToRoute = (coords?: Array<{ latitude: number; longitude: number }>) => {
    const safe = sanitizeCoords(coords);
    if (mapRef.current && safe.length > 0) {
      // add currentLocation and destination to ensure start & end visible
      const extra = [
        { latitude: currentLocation.latitude, longitude: currentLocation.longitude },
      ];
      if (destination && typeof (destination as any).latitude === 'number') {
        extra.push({ latitude: (destination as any).latitude, longitude: (destination as any).longitude });
      }
      try {
        // Use tighter side padding+reduced bottom padding so whole polyline fits well
        mapRef.current.fitToCoordinates([...extra, ...safe], {
          edgePadding: { top: 60, right: 40, bottom: 40, left: 40 },
          animated: true,
        });
      } catch (e) {
        // ignore occasional errors when map isn't ready
      }
    }
  };

  // whenever selectedRoute changes, fit to it (or fit to destination when no selection)
  useEffect(() => {
    if (selectedRoute) {
      fitToRoute(sanitizeCoords(selectedRoute.coordinates));
    } else if (destination) {
      fitToRoute([{ latitude: (destination as any).latitude, longitude: (destination as any).longitude }]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedRoute, destination, currentLocation]);

  const getSafetyColor = (score: number) => {
    if (score >= 80) return Colors.successGreen;
    if (score >= 60) return Colors.warningOrange;
    return Colors.emergencyRed;
  };

  const getCrimeColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'high': return '#ff4444';
      case 'medium': return '#ffaa00';
      case 'low': return '#ffcc00';
      default: return '#ff4444';
    }
  };

  const getSafeZoneColor = (type: string) => {
    switch (type) {
      case 'police_station': return '#4285f4'; // Blue
      case 'hospital': return '#34a853'; // Green
      case 'fire_station': return '#ea4335'; // Red
      case 'security_office': return '#fbbc05'; // Yellow
      case 'public_place': return '#ff9800'; // Orange
      case 'metro_station': return '#9c27b0'; // Purple
      default: return '#4285f4';
    }
  };

  const getSafeZoneIcon = (type: string) => {
    switch (type) {
      case 'police_station': return '👮';
      case 'hospital': return '🏥';
      case 'fire_station': return '🚒';
      case 'security_office': return '🛡️';
      case 'public_place': return '🏛️';
      case 'metro_station': return '🚇';
      default: return '📍';
    }
  };

  const getSafeZoneDescription = (zone: SafeZone) => {
    const typeMap: { [key: string]: string } = {
      'police_station': 'Police Station - 24/7 Emergency Help',
      'hospital': 'Hospital - Emergency Medical Services',
      'fire_station': 'Fire Station - Emergency Rescue Services',
      'security_office': 'Security Office - Private Security Assistance',
      'public_place': 'Public Place - Crowded & Well-lit Area',
      'metro_station': 'Metro Station - Public Transport Hub with Security',
    };
    return typeMap[zone.type] || 'Safe Zone';
  };

  // Count safe zones by type for the summary
  const getSafeZoneCounts = (safeZones: SafeZone[] = []) => {
    const counts: { [key: string]: number } = {};
    safeZones.forEach(zone => {
      counts[zone.type] = (counts[zone.type] || 0) + 1;
    });
    return counts;
  };

  const safeZoneCounts = selectedRoute ? getSafeZoneCounts(selectedRoute.safeZones) : {};

  return (
    <View style={styles.container}>
      <MapView
        ref={ref => {
          mapRef.current = ref;
        }}
        style={styles.map}
        initialRegion={{
          latitude: currentLocation.latitude,
          longitude: currentLocation.longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
        showsUserLocation
        showsMyLocationButton
        showsCompass
        showsScale
        onMapReady={onMapReady}
        {...(Platform.OS === 'android' ? { zoomControlEnabled: true } : {})}
      >
        {/* Current Location Marker */}
        <Marker
          coordinate={{
            latitude: currentLocation.latitude,
            longitude: currentLocation.longitude,
          }}
          title="You are here"
          description="Your current location"
        >
          <View style={styles.currentMarker}>
            <View style={styles.currentMarkerInner} />
          </View>
        </Marker>

        {/* Destination Marker */}
        {destination && (destination as any).latitude !== undefined && (
          <Marker
            coordinate={{
              latitude: (destination as any).latitude,
              longitude: (destination as any).longitude,
            }}
            title="Destination"
            description="Your destination"
          >
            <View style={styles.destinationMarker}>
              <Text style={styles.markerText}>🎯</Text>
            </View>
          </Marker>
        )}

        {/* Draw ALL routes (thin, semi-transparent), highlight selected route */}
        {routes.map((r, idx) => {
          const coords = sanitizeCoords(r.coordinates);
          if (coords.length < 2) return null;

          const isSelected = selectedRoute?.id === r.id;

          return (
            <Polyline
              key={r.id}
              coordinates={coords}
              strokeColor={
                isSelected
                  ? getSafetyColor(r.safetyScore)
                  : `${getSafetyColor(r.safetyScore)}55` // ~35% opacity
              }
              strokeWidth={isSelected ? 6 : 3}
              lineDashPattern={!isSelected && r.safetyScore < 60 ? [6, 4] : undefined}
            />
          );
        })}

        {/* Start / End markers for selected route */}
        {selectedRoute && sanitizeCoords(selectedRoute.coordinates).length > 0 && (
          <>
            <Marker 
              coordinate={sanitizeCoords(selectedRoute.coordinates)[0]} 
              title="Start Point"
              description="Route starting point"
            >
              <View style={styles.startMarker}>
                <Text style={styles.markerText}>🚶</Text>
              </View>
            </Marker>
            <Marker 
              coordinate={sanitizeCoords(selectedRoute.coordinates)[sanitizeCoords(selectedRoute.coordinates).length - 1]} 
              title="End Point"
              description="Route destination"
            >
              <View style={styles.endMarker}>
                <Text style={styles.markerText}>🏁</Text>
              </View>
            </Marker>
          </>
        )}

        {/* Crime Hotspots for selected route */}
        {selectedRoute?.crimeHotspots?.map((hotspot: CrimeHotspot) => (
          <React.Fragment key={hotspot.id}>
            <Circle
              center={{ latitude: hotspot.latitude, longitude: hotspot.longitude }}
              radius={hotspot.radius ?? 200}
              fillColor={`${getCrimeColor(hotspot.riskLevel ?? 'high')}33`}
              strokeColor={getCrimeColor(hotspot.riskLevel ?? 'high')}
              strokeWidth={1}
            />
            <Marker
              coordinate={{ latitude: hotspot.latitude, longitude: hotspot.longitude }}
              title={`${hotspot.crimeType ?? 'Crime'} - ${hotspot.riskLevel ?? 'high'} risk`}
              description={hotspot.description}
            >
              <View style={[styles.crimeMarker, { backgroundColor: getCrimeColor(hotspot.riskLevel ?? 'high') }]}>
                <Text style={styles.crimeMarkerText}>⚠️</Text>
              </View>
            </Marker>
          </React.Fragment>
        ))}

        {/* Safe Zones for selected route */}
        {selectedRoute?.safeZones?.map((zone: SafeZone) => (
          <Marker
            key={zone.id}
            coordinate={{ latitude: zone.latitude, longitude: zone.longitude }}
            title={zone.name}
            description={getSafeZoneDescription(zone)}
          >
            <View style={[styles.safeZoneMarker, { backgroundColor: getSafeZoneColor(zone.type) }]}>
              <Text style={styles.safeZoneMarkerText}>{getSafeZoneIcon(zone.type)}</Text>
            </View>
          </Marker>
        ))}

        {/* Show safe zones for all routes when no route is selected */}
        {!selectedRoute && routes.length > 0 && (
          <>
            {routes.flatMap(route => 
              route.safeZones?.map((zone: SafeZone) => (
                <Marker
                  key={`${route.id}-${zone.id}`}
                  coordinate={{ latitude: zone.latitude, longitude: zone.longitude }}
                  title={zone.name}
                  description={getSafeZoneDescription(zone)}
                >
                  <View style={[styles.safeZoneMarker, { backgroundColor: getSafeZoneColor(zone.type) }]}>
                    <Text style={styles.safeZoneMarkerText}>{getSafeZoneIcon(zone.type)}</Text>
                  </View>
                </Marker>
              )) || []
            )}
          </>
        )}
      </MapView>

      {/* Map info card with safe places count and breakdown */}
      <View style={styles.mapControls}>
        <Text style={styles.mapTitle}>Bengaluru Safe Routes</Text>
        <Text style={styles.mapSubtitle}>
          {selectedRoute 
            ? `Viewing: ${selectedRoute.name} • ${selectedRoute.safeZones?.length || 0} safe places` 
            : 'Enter destination to begin'
          }
        </Text>
        
        {selectedRoute && selectedRoute.safeZones && selectedRoute.safeZones.length > 0 && (
          <View style={styles.safePlacesSummary}>
            <Text style={styles.safePlacesSummaryTitle}>🛡️ Safe Places Along Route:</Text>
            <View style={styles.safePlacesGrid}>
              {Object.entries(safeZoneCounts).map(([type, count]) => (
                <View key={type} style={styles.safePlaceItem}>
                  <Text style={[styles.safePlaceIcon, { color: getSafeZoneColor(type) }]}>
                    {getSafeZoneIcon(type)}
                  </Text>
                  <Text style={styles.safePlaceCount}>{count}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Route Safety Score */}
        {selectedRoute && (
          <View style={styles.safetyScoreContainer}>
            <Text style={styles.safetyScoreLabel}>Route Safety Score:</Text>
            <View style={styles.safetyScoreBar}>
              <View 
                style={[
                  styles.safetyScoreFill,
                  { 
                    width: `${selectedRoute.safetyScore}%`,
                    backgroundColor: getSafetyColor(selectedRoute.safetyScore)
                  }
                ]} 
              />
            </View>
            <Text style={[
              styles.safetyScoreText,
              { color: getSafetyColor(selectedRoute.safetyScore) }
            ]}>
              {selectedRoute.safetyScore}/100
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  map: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.lightGray,
    borderRadius: 12,
  },
  placeholderText: {
    fontSize: 16,
    color: Colors.gray,
    textAlign: 'center',
    fontWeight: '500',
  },
  currentMarker: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.primaryBlue,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: Colors.white,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  currentMarkerInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.white,
  },
  destinationMarker: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: Colors.primaryBlue,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  startMarker: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.successGreen,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.white,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  endMarker: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.emergencyRed,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.white,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  crimeMarker: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.white,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
    elevation: 3,
  },
  crimeMarkerText: {
    fontSize: 10,
  },
  safeZoneMarker: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.white,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  safeZoneMarkerText: {
    fontSize: 14,
  },
  markerText: {
    fontSize: 14,
  },
  mapControls: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
    backgroundColor: Colors.white,
    padding: 16,
    borderRadius: 12,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  mapTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.darkGray,
    marginBottom: 4,
  },
  mapSubtitle: {
    fontSize: 13,
    color: Colors.gray,
    marginBottom: 12,
  },
  safePlacesSummary: {
    marginBottom: 12,
  },
  safePlacesSummaryTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.darkGray,
    marginBottom: 8,
  },
  safePlacesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  safePlaceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: Colors.lightGray,
  },
  safePlaceIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  safePlaceCount: {
    fontSize: 11,
    fontWeight: 'bold',
    color: Colors.darkGray,
  },
  safetyScoreContainer: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.lightGray,
  },
  safetyScoreLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.darkGray,
    marginBottom: 6,
  },
  safetyScoreBar: {
    height: 6,
    backgroundColor: Colors.lightGray,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 4,
  },
  safetyScoreFill: {
    height: '100%',
    borderRadius: 3,
  },
  safetyScoreText: {
    fontSize: 11,
    fontWeight: 'bold',
    textAlign: 'right',
  },
});