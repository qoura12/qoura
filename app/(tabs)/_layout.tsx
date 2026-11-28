import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/src/constants/theme';
import { useAppTranslation } from '@/src/hooks/useAppTranslation';

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

const tabIcons: Record<string, { active: IoniconName; inactive: IoniconName }> = {
  index: { active: 'home', inactive: 'home-outline' },
  places: { active: 'compass', inactive: 'compass-outline' },
  saved: { active: 'heart', inactive: 'heart-outline' },
  bookings: { active: 'calendar', inactive: 'calendar-outline' },
  settings: { active: 'settings', inactive: 'settings-outline' },
};

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, 8);
  const { t, textDirection } = useAppTranslation();

  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.navy,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
          marginBottom: 2,
          ...(textDirection === 'rtl' ? { fontFamily: 'Cairo_700Bold' } : {}),
        },
        tabBarStyle: {
          height: 60 + bottomPad,
          paddingBottom: bottomPad,
          paddingTop: 0,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          backgroundColor: colors.white,
          direction: textDirection,
        },
        tabBarIcon: ({ focused, size }) => {
          const entry = tabIcons[route.name] ?? tabIcons.index;
          return (
            <Ionicons
              name={focused ? entry.active : entry.inactive}
              size={size ?? 21}
              color={focused ? colors.navy : colors.muted}
            />
          );
        },
      })}
    >
      <Tabs.Screen name="index" options={{ title: t.tabHome }} />
      <Tabs.Screen name="places" options={{ title: t.tabPlaces }} />
      <Tabs.Screen name="saved" options={{ title: t.tabSaved }} />
      <Tabs.Screen name="bookings" options={{ title: t.tabBookings }} />
      <Tabs.Screen name="settings" options={{ title: t.tabSettings }} />
    </Tabs>
  );
}
