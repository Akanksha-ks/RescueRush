import { Ionicons } from '@expo/vector-icons';
import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import SafeRouteMap from '../../components/SafeRouteMap';
import { Colors } from '../../constants/Colors';
import { useLocation } from '../../hooks/useLocation';
import { mapsService } from '../../services/mapsService';
import { Route } from '../../types';

export default function RoutesScreen() {
  const { location } = useLocation();
  const [destination, setDestination] = useState('');
  const [routes, setRoutes] = useState<Route[]>([]);
  const [selectedRoute, setSelectedRoute] = useState<Route | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [destinationCoords, setDestinationCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [destinationAddress, setDestinationAddress] = useState('');
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // scroll ref for route cards
  const scrollRef = useRef<ScrollView | null>(null);

  const popularDestinations = [
    'MG Road', 'Koramangala', 'Whitefield', 'Electronic City',
    'Majestic', 'Indiranagar', 'Jayanagar', 'HSR Layout'
  ];

  const calculateRoutes = async () => {
    if (!destination.trim()) {
      Alert.alert('Error', 'Please enter a destination in Bengaluru');
      return;
    }

    if (!location) {
      Alert.alert('Error', 'Waiting for your current location...');
      return;
    }

    setIsLoading(true);
    setRoutes([]);
    setSelectedRoute(null);
    setDestinationCoords(null);
    setDestinationAddress('');

    try {
      const geocodeResult = await mapsService.geocodeAddress(destination);
      
      // Validate geocoding result
      if (!geocodeResult || !geocodeResult.lat || !geocodeResult.lng) {
        throw new Error('Could not find coordinates for this destination');
      }
      
      setDestinationCoords({ 
        latitude: geocodeResult.lat, 
        longitude: geocodeResult.lng 
      });
      setDestinationAddress(geocodeResult.address);

      const currentLocation = {
        lat: location.coords.latitude,
        lng: location.coords.longitude,
      };

      const destinationLocation = {
        lat: geocodeResult.lat,
        lng: geocodeResult.lng,
      };

      const calculatedRoutes = await mapsService.getSafeDirections(currentLocation, destinationLocation);

      // Validate routes have coordinates
      const validRoutes = calculatedRoutes.filter(route => 
        route.coordinates && route.coordinates.length >= 2
      );

      if (validRoutes.length === 0) {
        throw new Error('No valid routes could be generated');
      }

      setRoutes(validRoutes);
      setSelectedRoute(validRoutes[0] ?? null);

      // animate in
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();

      setTimeout(() => {
        scrollToRouteIndex(0);
      }, 500);

    } catch (error: any) {
      console.error('Route calculation error:', error);
      Alert.alert(
        'Error', 
        error.message || 'Failed to calculate routes. Please check your connection and try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const CARD_WIDTH = 320;
  const CARD_MARGIN_RIGHT = 12;
  const scrollToRouteIndex = (index: number) => {
    const x = index * (CARD_WIDTH + CARD_MARGIN_RIGHT);
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ x, animated: true });
    }
  };

  // when user picks route from list, scroll list and set selected route (map will highlight because prop changes)
  const onSelectRoute = (route: Route, index: number) => {
    setSelectedRoute(route);
    scrollToRouteIndex(index);
  };

  // start external navigation (Google Maps/Apple Maps) using selected route's start/end
  const startNavigation = (route: Route) => {
    // Use destinationCoords as fallback if route coordinates are missing
    const destCoord = route.coordinates && route.coordinates.length > 0 
      ? route.coordinates[route.coordinates.length - 1] 
      : destinationCoords;

    const startCoord = route.coordinates && route.coordinates.length > 0 
      ? route.coordinates[0] 
      : {
          latitude: location?.coords.latitude || 12.9716, // Bangalore fallback
          longitude: location?.coords.longitude || 77.5946,
        };

    // Validate coordinates
    if (!destCoord || !destCoord.latitude || !destCoord.longitude) {
      Alert.alert('Navigation Error', 'Destination coordinates are not available. Please try searching again.');
      return;
    }

    if (!startCoord || !startCoord.latitude || !startCoord.longitude) {
      Alert.alert('Navigation Error', 'Current location is not available. Please check your location services.');
      return;
    }

    const warnings = route.warnings.length > 0 ? `\n\n⚠️ Warnings:\n• ${route.warnings.join('\n• ')}` : '';
    const features = route.features.length > 0 ? `\n\n✅ Safety Features:\n• ${route.features.join('\n• ')}` : '';
    
    // Add safe places information
    const safePlacesInfo = route.safeZones && route.safeZones.length > 0 
      ? `\n\n🛡️ Safe Places Along Route:\n• ${route.safeZones.slice(0, 3).map(zone => zone.name).join('\n• ')}${route.safeZones.length > 3 ? `\n• ...and ${route.safeZones.length - 3} more` : ''}`
      : '';

    Alert.alert(
      'Start Safe Navigation',
      `Navigate via ${route.name}?\n\n🛡️ Safety Score: ${route.safetyScore}%\n⏱️ Duration: ${route.duration}\n📏 Distance: ${route.distance}${features}${safePlacesInfo}${warnings}`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Start Navigation',
          onPress: () => {
            const dLat = destCoord.latitude;
            const dLng = destCoord.longitude;
            const sLat = startCoord.latitude;
            const sLng = startCoord.longitude;

            if (Platform.OS === 'ios') {
              // Apple Maps
              const url = `http://maps.apple.com/?saddr=${sLat},${sLng}&daddr=${dLat},${dLng}&dirflg=w`;
              Linking.openURL(url).catch(err => {
                console.error('Open Apple Maps failed', err);
                Alert.alert('Error', 'Could not open Apple Maps. Please ensure it is installed.');
              });
            } else {
              // Android/others, use Google Maps
              const url = `https://www.google.com/maps/dir/?api=1&origin=${sLat},${sLng}&destination=${dLat},${dLng}&travelmode=walking`;
              Linking.openURL(url).catch(err => {
                console.error('Open Google Maps failed', err);
                Alert.alert('Error', 'Could not open Google Maps. Please ensure it is installed.');
              });
            }
          },
        },
      ]
    );
  };

  const getSafetyColor = (score: number) => {
    if (score >= 80) return Colors.successGreen;
    if (score >= 60) return Colors.warningOrange;
    return Colors.emergencyRed;
  };

  const handleDestinationSuggestion = (place: string) => {
    setDestination(place);
  };

  const clearSearch = () => {
    setDestination('');
    setRoutes([]);
    setSelectedRoute(null);
    setDestinationCoords(null);
    setDestinationAddress('');
  };

  // Get safe zone icon based on type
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

  // Get route badge text based on route type
  const getRouteBadgeText = (route: Route, index: number) => {
    if (route.name.includes('Premium') || route.safetyScore >= 85) {
      return '🥇 Premium Safe';
    } else if (route.name.includes('Balanced') || (route.safetyScore >= 70 && route.safetyScore < 85)) {
      return '🥈 Balanced';
    } else {
      return '🥉 Direct Route';
    }
  };

  return (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Safe Route Navigation</Text>
        <Text style={styles.headerSubtitle}>Bengaluru • Crime-aware routing</Text>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <View style={styles.inputContainer}>
          <Ionicons name="location-outline" size={20} color={Colors.primaryBlue} />
          <TextInput
            style={styles.textInput}
            placeholder="Where in Bengaluru?"
            value={destination}
            onChangeText={setDestination}
            placeholderTextColor={Colors.gray}
            returnKeyType="search"
            onSubmitEditing={calculateRoutes}
          />
          {destination.length > 0 && (
            <TouchableOpacity onPress={clearSearch}>
              <Ionicons name="close-circle" size={20} color={Colors.gray} />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity
          style={[styles.searchButton, isLoading && styles.buttonDisabled]}
          onPress={calculateRoutes}
          disabled={isLoading}
        >
          {isLoading ? <ActivityIndicator color={Colors.white} size="small" /> : <Ionicons name="navigate" size={20} color={Colors.white} />}
        </TouchableOpacity>
      </View>

      {/* Suggestions */}
      {!routes.length && (
        <View style={styles.suggestionsContainer}>
          <Text style={styles.suggestionsTitle}>Popular Bengaluru Destinations</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.suggestionsScroll}>
            <View style={styles.suggestionsRow}>
              {popularDestinations.map((place) => (
                <TouchableOpacity key={place} style={styles.suggestionChip} onPress={() => handleDestinationSuggestion(place)}>
                  <Ionicons name="location" size={14} color={Colors.primaryBlue} />
                  <Text style={styles.suggestionText}>{place}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>
      )}

      {/* Map - Now larger */}
      <View style={styles.mapContainer}>
        {location ? (
          <SafeRouteMap
            currentLocation={{
              latitude: location.coords.latitude,
              longitude: location.coords.longitude,
            }}
            destination={destinationCoords}
            routes={routes}
            selectedRoute={selectedRoute}
          />
        ) : (
          <View style={styles.mapPlaceholder}>
            <ActivityIndicator size="large" color={Colors.primaryBlue} />
            <Text style={styles.mapPlaceholderText}>Getting your location...</Text>
          </View>
        )}
      </View>

      {/* Routes list */}
      {routes.length > 0 && (
        <Animated.View style={[styles.routesContainer, { opacity: fadeAnim }]}>
          <View style={styles.routesHeader}>
            <View>
              <Text style={styles.routesTitle}>Safe Routes Found</Text>
              <Text style={styles.routesSubtitle}>To: {destinationAddress}</Text>
            </View>
            <Text style={styles.routesCount}>{routes.length} routes</Text>
          </View>

          <ScrollView
            ref={ref => {
              scrollRef.current = ref;
            }}
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.routesScrollView}
            contentContainerStyle={styles.routesContent}
          >
            {routes.map((route, index) => (
              <TouchableOpacity
                key={route.id}
                style={[styles.routeCard, selectedRoute?.id === route.id && styles.selectedRouteCard]}
                onPress={() => {
                  if (route.coordinates && route.coordinates.length >= 2) {
                    onSelectRoute(route, index);
                  } else {
                    Alert.alert('Route Error', 'This route is not available for navigation.');
                  }
                }}
                activeOpacity={0.9}
              >
                <View style={styles.routeBadge}>
                  <Text style={styles.routeBadgeText}>
                    {getRouteBadgeText(route, index)}
                  </Text>
                </View>

                <View style={styles.routeHeader}>
                  <Text style={styles.routeName}>{route.name}</Text>
                  <View style={[styles.safetyScore, { backgroundColor: getSafetyColor(route.safetyScore) + '20' }]}>
                    <Ionicons name={route.safetyScore >= 80 ? 'shield-checkmark' : route.safetyScore >= 60 ? 'warning' : 'alert-circle'} size={16} color={getSafetyColor(route.safetyScore)} />
                    <Text style={[styles.safetyScoreText, { color: getSafetyColor(route.safetyScore) }]}>{route.safetyScore}%</Text>
                  </View>
                </View>

                <View style={styles.routeDetails}>
                  <View style={styles.detailItem}>
                    <Ionicons name="time-outline" size={14} color={Colors.gray} />
                    <Text style={styles.detailText}>{route.duration}</Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Ionicons name="navigate-outline" size={14} color={Colors.gray} />
                    <Text style={styles.detailText}>{route.distance}</Text>
                  </View>
                </View>

                <View style={styles.routeFeatures}>
                  <Text style={styles.featuresTitle}>Safety Features</Text>
                  {route.features.slice(0, 2).map((feature, idx) => (
                    <View key={idx} style={styles.featureTag}>
                      <Ionicons name="checkmark-circle" size={12} color={Colors.successGreen} />
                      <Text style={styles.featureText}>{feature}</Text>
                    </View>
                  ))}
                </View>

                {/* Safe Places Along Route */}
                {route.safeZones && route.safeZones.length > 0 && (
                  <View style={styles.safePlacesContainer}>
                    <View style={styles.safePlacesHeader}>
                      <Ionicons name="shield-checkmark" size={14} color={Colors.successGreen} />
                      <Text style={styles.safePlacesTitle}>
                        {route.safeZones.length} Safe Places
                      </Text>
                    </View>
                    <View style={styles.safePlacesIcons}>
                      {route.safeZones.slice(0, 6).map((zone, idx) => (
                        <Text key={idx} style={styles.safePlaceIcon}>
                          {getSafeZoneIcon(zone.type)}
                        </Text>
                      ))}
                      {route.safeZones.length > 6 && (
                        <Text style={styles.moreSafePlaces}>+{route.safeZones.length - 6}</Text>
                      )}
                    </View>
                    <Text style={styles.safePlacesDescription}>
                      Police stations, hospitals, metro stations, and safe zones along your route
                    </Text>
                  </View>
                )}

                {route.warnings.length > 0 && (
                  <View style={styles.warningsContainer}>
                    <View style={styles.warningHeader}>
                      <Ionicons name="alert-circle" size={14} color={Colors.emergencyRed} />
                      <Text style={styles.warningTitle}>Warnings</Text>
                    </View>
                    {route.warnings.slice(0, 2).map((w, i) => <Text key={i} style={styles.warningText}>• {w}</Text>)}
                  </View>
                )}

                <TouchableOpacity 
                  style={[styles.navigateButton, { backgroundColor: getSafetyColor(route.safetyScore) }]} 
                  onPress={() => startNavigation(route)}
                >
                  <Ionicons name="play" size={16} color={Colors.white} />
                  <Text style={styles.navigateButtonText}>{selectedRoute?.id === route.id ? 'Start Navigation' : 'Select Route'}</Text>
                </TouchableOpacity>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Animated.View>
      )}

      {/* Loading overlay */}
      {isLoading && (
        <View style={styles.loadingOverlay}>
          <View style={styles.loadingContent}>
            <ActivityIndicator size="large" color={Colors.primaryBlue} />
            <Text style={styles.loadingText}>Finding safest routes...</Text>
            <Text style={styles.loadingSubtext}>Analyzing Bengaluru crime data</Text>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    backgroundColor: Colors.white,
    padding: 16,
    paddingTop: Platform.OS === 'ios' ? 60 : 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.darkGray,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.gray,
  },
  searchContainer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: Colors.white,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
  },
  inputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginRight: 12,
    borderWidth: 1,
    borderColor: Colors.lightGray,
  },
  textInput: {
    flex: 1,
    marginLeft: 8,
    marginRight: 8,
    fontSize: 16,
    color: Colors.darkGray,
  },
  searchButton: {
    backgroundColor: Colors.primaryBlue,
    padding: 12,
    borderRadius: 12,
    minWidth: 44,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primaryBlue,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  suggestionsContainer: {
    backgroundColor: Colors.white,
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
  },
  suggestionsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.darkGray,
    marginBottom: 12,
  },
  suggestionsScroll: {
    marginHorizontal: -16,
  },
  suggestionsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
  },
  suggestionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: Colors.lightGray,
  },
  suggestionText: {
    fontSize: 14,
    color: Colors.primaryBlue,
    marginLeft: 4,
    fontWeight: '500',
  },
  mapContainer: {
    height: 400, // Increased from flex: 1 to fixed larger height
    margin: 16,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  mapPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.lightGray,
    borderRadius: 12,
  },
  mapPlaceholderText: {
    marginTop: 12,
    fontSize: 16,
    color: Colors.gray,
  },
  routesContainer: {
    backgroundColor: Colors.white,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.lightGray,
  },
  routesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  routesTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.darkGray,
    marginBottom: 4,
  },
  routesSubtitle: {
    fontSize: 14,
    color: Colors.gray,
  },
  routesCount: {
    fontSize: 14,
    color: Colors.primaryBlue,
    fontWeight: '600',
  },
  routesScrollView: {
    marginHorizontal: -16,
  },
  routesContent: {
    paddingHorizontal: 16,
  },
  routeCard: {
    width: 320,
    backgroundColor: Colors.background,
    padding: 16,
    borderRadius: 12,
    marginRight: 12,
    borderWidth: 1,
    borderColor: Colors.lightGray,
  },
  selectedRouteCard: {
    borderColor: Colors.primaryBlue,
    backgroundColor: '#e3f2fd',
    borderWidth: 2,
    transform: [{ scale: 1.02 }],
  },
  routeBadge: {
    backgroundColor: Colors.primaryBlue,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  routeBadgeText: {
    fontSize: 10,
    color: Colors.white,
    fontWeight: 'bold',
  },
  routeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  routeName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.darkGray,
    flex: 1,
  },
  safetyScore: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  safetyScoreText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  routeDetails: {
    flexDirection: 'row',
    marginBottom: 12,
    justifyContent: 'space-between',
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailText: {
    fontSize: 14,
    color: Colors.gray,
    marginLeft: 4,
    fontWeight: '500',
  },
  routeFeatures: {
    marginBottom: 12,
  },
  featuresTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.gray,
    marginBottom: 6,
  },
  featureTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e8f5e8',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 4,
    alignSelf: 'flex-start',
  },
  featureText: {
    fontSize: 12,
    color: Colors.successGreen,
    marginLeft: 4,
    fontWeight: '500',
  },
  // Updated styles for safe places
  safePlacesContainer: {
    marginBottom: 12,
    backgroundColor: '#f8fff8',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.successGreen + '30',
  },
  safePlacesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  safePlacesTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.successGreen,
    marginLeft: 4,
  },
  safePlacesIcons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 6,
  },
  safePlaceIcon: {
    fontSize: 16,
    marginRight: 6,
    marginBottom: 4,
  },
  moreSafePlaces: {
    fontSize: 12,
    color: Colors.gray,
    fontWeight: '500',
  },
  safePlacesDescription: {
    fontSize: 10,
    color: Colors.gray,
    fontStyle: 'italic',
  },
  warningsContainer: {
    backgroundColor: '#ffebee',
    padding: 8,
    borderRadius: 8,
    marginBottom: 12,
    borderLeftWidth: 3,
    borderLeftColor: Colors.emergencyRed,
  },
  warningHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  warningTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.emergencyRed,
    marginLeft: 4,
  },
  warningText: {
    fontSize: 11,
    color: Colors.emergencyRed,
    marginLeft: 8,
    lineHeight: 14,
  },
  navigateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  navigateButtonText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  loadingContent: {
    alignItems: 'center',
    backgroundColor: Colors.white,
    padding: 24,
    borderRadius: 16,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 18,
    fontWeight: '600',
    color: Colors.darkGray,
    textAlign: 'center',
  },
  loadingSubtext: {
    marginTop: 8,
    fontSize: 14,
    color: Colors.gray,
    textAlign: 'center',
  },
});