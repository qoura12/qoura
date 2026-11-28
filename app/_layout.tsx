import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BookingProvider } from '@/src/store/BookingContext';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <BookingProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#FFFFFF' } }}>
          <Stack.Screen name="(auth)/login" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="place/[id]" />
          <Stack.Screen name="booking/request" />
          <Stack.Screen name="booking/confirmation" />
        </Stack>
      </BookingProvider>
    </SafeAreaProvider>
  );
}
