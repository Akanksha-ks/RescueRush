import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { Provider } from 'react-redux';
import LocationTracker from '../components/LocationTracker';
import ShakeDetector from '../components/ShakeDetector';
import { Colors } from '../constants/Colors';
import { AuthProvider, useAuth } from '../contexts/AuthContext';
import { store } from '../store';

function RootLayoutContent() {
  const { isLoading, isAuthenticated } = useAuth();
  const [appReady, setAppReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setAppReady(true), 1000);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading || !appReady) {
    return (
      <View style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colors.background
      }}>
        <ActivityIndicator size="large" color={Colors.emergencyRed} />
        <Text style={{ marginTop: 16, color: Colors.gray }}>Loading WomenRescueRush...</Text>
      </View>
    );
  }

  return (
    <>
      {/* ✅ Background services moved ABOVE the Stack */}
      {isAuthenticated && (
        <>
          <LocationTracker />
          <ShakeDetector />
        </>
      )}

      {/* ✅ No non-screen components inside the Stack */}
      <Stack screenOptions={{ headerShown: false }}>
        {isAuthenticated ? (
          <>
            <Stack.Screen name="(tabs)" />

            <Stack.Screen
              name="fake-call"
              options={{
                presentation: 'modal',
                title: 'Fake Call',
              }}
            />

            <Stack.Screen
              name="alarm"
              options={{
                presentation: 'modal',
                title: 'Emergency Alarm',
              }}
            />

            <Stack.Screen
              name="emergency"
              options={{
                presentation: 'modal',
                title: 'Emergency',
              }}
            />
          </>
        ) : (
          <>
            <Stack.Screen name="(auth)" />
            <Stack.Screen name="index" />
          </>
        )}
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <AuthProvider>
        <RootLayoutContent />
      </AuthProvider>
    </Provider>
  );
}
