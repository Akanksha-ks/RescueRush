import React from 'react';
import {
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { Colors } from '../constants/Colors';
import { Location, Route } from '../types';

interface SafeRouteMapProps {
  currentLocation: Location | null;
  destination: Location | null;
  selectedRoute: Route | null;
  crimeData?: any;
  onMapReady?: () => void;
}

export default function SafeRouteMap({ 
  selectedRoute, 
  currentLocation,
  destination 
}: SafeRouteMapProps) {
  const getSafetyColor = (score: number) => {
    if (score >= 80) return Colors.successGreen;
    if (score >= 60) return Colors.warningOrange;
    return Colors.emergencyRed;
  };

  return (
    <View style={styles.webMapContainer}>
      <View style={styles.webMapContent}>
        <Text style={styles.webMapTitle}>🗺️ Bengaluru Safe Routes</Text>
        <Text style={styles.webMapSubtitle}>
          Interactive maps available in mobile app
        </Text>
        
        {/* Location Info */}
        <View style={styles.webLocationInfo}>
          {currentLocation && (
            <View style={styles.webLocationItem}>
              <Text style={styles.webLocationLabel}>📍 Your Location:</Text>
              <Text style={styles.webLocationText}>
                {currentLocation.latitude.toFixed(4)}, {currentLocation.longitude.toFixed(4)}
              </Text>
            </View>
          )}
          {destination && (
            <View style={styles.webLocationItem}>
              <Text style={styles.webLocationLabel}>🎯 Destination:</Text>
              <Text style={styles.webLocationText}>
                {destination.latitude.toFixed(4)}, {destination.longitude.toFixed(4)}
              </Text>
            </View>
          )}
        </View>

        {/* Route Info */}
        {selectedRoute && (
          <View style={styles.webRouteInfo}>
            <View style={styles.webRouteHeader}>
              <Text style={styles.webRouteName}>{selectedRoute.name}</Text>
              <View style={[
                styles.webSafetyBadge,
                { backgroundColor: getSafetyColor(selectedRoute.safetyScore) }
              ]}>
                <Text style={styles.webSafetyBadgeText}>
                  {selectedRoute.safetyScore}% Safe
                </Text>
              </View>
            </View>
            
            <View style={styles.webRouteDetails}>
              <View style={styles.webDetailItem}>
                <Text style={styles.webDetailIcon}>⏱️</Text>
                <Text style={styles.webDetailText}>{selectedRoute.duration}</Text>
              </View>
              <View style={styles.webDetailItem}>
                <Text style={styles.webDetailIcon}>📏</Text>
                <Text style={styles.webDetailText}>{selectedRoute.distance}</Text>
              </View>
            </View>
            
            {/* Safety Features */}
            {selectedRoute.features.length > 0 && (
              <View style={styles.webFeatures}>
                <Text style={styles.webFeaturesTitle}>Safety Features:</Text>
                {selectedRoute.features.slice(0, 3).map((feature, index) => (
                  <View key={index} style={styles.webFeatureItem}>
                    <Text style={styles.webFeatureIcon}>🛡️</Text>
                    <Text style={styles.webFeatureText}>{feature}</Text>
                  </View>
                ))}
              </View>
            )}

            {/* Crime Hotspots */}
            {selectedRoute.crimeHotspots.length > 0 && (
              <View style={styles.webHotspots}>
                <Text style={styles.webHotspotsTitle}>⚠️ Crime Areas:</Text>
                <Text style={styles.webHotspotsText}>
                  {selectedRoute.crimeHotspots.length} high-risk area{selectedRoute.crimeHotspots.length > 1 ? 's' : ''} detected
                </Text>
              </View>
            )}

            {/* Safe Zones */}
            {selectedRoute.safeZones.length > 0 && (
              <View style={styles.webSafeZones}>
                <Text style={styles.webSafeZonesTitle}>🛡️ Safe Zones:</Text>
                <Text style={styles.webSafeZonesText}>
                  {selectedRoute.safeZones.length} safe zone{selectedRoute.safeZones.length > 1 ? 's' : ''} nearby
                </Text>
              </View>
            )}

            {/* Warnings */}
            {selectedRoute.warnings.length > 0 && (
              <View style={styles.webWarnings}>
                <Text style={styles.webWarningsTitle}>🚨 Warnings:</Text>
                {selectedRoute.warnings.map((warning, index) => (
                  <Text key={index} style={styles.webWarningText}>• {warning}</Text>
                ))}
              </View>
            )}
          </View>
        )}
        
        {/* Legend */}
        <View style={styles.webLegend}>
          <Text style={styles.webLegendTitle}>Safety Legend:</Text>
          <View style={styles.webLegendItem}>
            <View style={[styles.webLegendColor, { backgroundColor: Colors.successGreen }]} />
            <Text style={styles.webLegendText}>Safe Route (80-100%)</Text>
          </View>
          <View style={styles.webLegendItem}>
            <View style={[styles.webLegendColor, { backgroundColor: Colors.warningOrange }]} />
            <Text style={styles.webLegendText}>Moderate Route (60-79%)</Text>
          </View>
          <View style={styles.webLegendItem}>
            <View style={[styles.webLegendColor, { backgroundColor: Colors.emergencyRed }]} />
            <Text style={styles.webLegendText}>Risky Route (Below 60%)</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  webMapContainer: {
    flex: 1,
    backgroundColor: Colors.background,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.lightGray,
    borderStyle: 'dashed',
  },
  webMapContent: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  webMapTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.darkGray,
    textAlign: 'center',
    marginBottom: 8,
  },
  webMapSubtitle: {
    fontSize: 16,
    color: Colors.gray,
    textAlign: 'center',
    marginBottom: 24,
  },
  webLocationInfo: {
    backgroundColor: Colors.white,
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  webLocationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  webLocationLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.darkGray,
    marginRight: 8,
  },
  webLocationText: {
    fontSize: 14,
    color: Colors.gray,
  },
  webRouteInfo: {
    backgroundColor: Colors.white,
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  webRouteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  webRouteName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.darkGray,
    flex: 1,
  },
  webSafetyBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  webSafetyBadgeText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: Colors.white,
  },
  webRouteDetails: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  webDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
  },
  webDetailIcon: {
    marginRight: 6,
  },
  webDetailText: {
    fontSize: 14,
    color: Colors.gray,
    fontWeight: '500',
  },
  webFeatures: {
    marginBottom: 12,
  },
  webFeaturesTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.darkGray,
    marginBottom: 8,
  },
  webFeatureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  webFeatureIcon: {
    marginRight: 8,
  },
  webFeatureText: {
    fontSize: 14,
    color: Colors.gray,
  },
  webHotspots: {
    backgroundColor: '#fff3cd',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  webHotspotsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#856404',
    marginBottom: 4,
  },
  webHotspotsText: {
    fontSize: 12,
    color: '#856404',
  },
  webSafeZones: {
    backgroundColor: '#d1edff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  webSafeZonesTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#004085',
    marginBottom: 4,
  },
  webSafeZonesText: {
    fontSize: 12,
    color: '#004085',
  },
  webWarnings: {
    backgroundColor: '#f8d7da',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  webWarningsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.emergencyRed,
    marginBottom: 4,
  },
  webWarningText: {
    fontSize: 12,
    color: Colors.emergencyRed,
    marginLeft: 8,
    lineHeight: 16,
  },
  webLegend: {
    backgroundColor: Colors.white,
    padding: 16,
    borderRadius: 8,
  },
  webLegendTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.darkGray,
    marginBottom: 12,
  },
  webLegendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  webLegendColor: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: 12,
  },
  webLegendText: {
    fontSize: 14,
    color: Colors.gray,
  },
});