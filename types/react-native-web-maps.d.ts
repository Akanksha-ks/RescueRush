declare module 'react-native-web-maps' {
  import { ComponentType } from 'react';
    import { ViewProps } from 'react-native';

  export interface Region {
    latitude: number;
    longitude: number;
    latitudeDelta: number;
    longitudeDelta: number;
  }

  export interface LatLng {
    latitude: number;
    longitude: number;
  }

  export interface MapViewProps extends ViewProps {
    region?: Region;
    initialRegion?: Region;
    showsUserLocation?: boolean;
    showsMyLocationButton?: boolean;
    onRegionChange?: (region: Region) => void;
    onRegionChangeComplete?: (region: Region) => void;
    style?: any;
  }

  export interface MarkerProps {
    coordinate: LatLng;
    title?: string;
    description?: string;
    children?: React.ReactNode;
  }

  export interface PolylineProps {
    coordinates: LatLng[];
    strokeColor?: string;
    strokeWidth?: number;
  }

  const MapView: ComponentType<MapViewProps>;
  const Marker: ComponentType<MarkerProps>;
  const Polyline: ComponentType<PolylineProps>;

  export default MapView;
  export { Marker, Polyline };
}