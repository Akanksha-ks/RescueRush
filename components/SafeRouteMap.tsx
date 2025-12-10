// components/SafeRouteMap.tsx
import { Platform } from 'react-native';

const SafeRouteMap = Platform.select({
  web: () => require('./SafeRouteMap.web').default,
  default: () => require('./SafeRouteMap.native').default,
})();

export default SafeRouteMap;