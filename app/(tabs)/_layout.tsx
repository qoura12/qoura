import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/src/constants/theme';

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

const TAB_ICONS: Record<string, { active: IoniconName; inactive: IoniconName }> = {
  index:    { active: 'home',     inactive: 'home-outline'     },
  places:   { active: 'compass',  inactive: 'compass-outline'  },
  saved:    { active: 'heart',    inactive: 'heart-outline'    },
  bookings: { active: 'calendar', inactive: 'calendar-outline' },
  settings: { active: 'settings', inactive: 'settings-outline' },
};

function TabIcon({ routeName, focused }: { routeName: string; focused: boolean }) {
  const entry = TAB_ICONS[routeName] ?? TAB_ICONS.index;
  return (
    <View style={styles.iconContainer}>
      <View style={[styles.indicator, focused && styles.indicatorActive]} />
      <Ionicons
        name={focused ? entry.active : entry.inactive}
        size={22}
        color={focused ? colors.navy : colors.muted}
      />
    </View>
  );
}

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, 8);

  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.navy,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700', marginBottom: 2 },
        tabBarStyle: {
          height: 60 + bottomPad,
          paddingBottom: bottomPad,
          paddingTop: 0,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          backgroundColor: colors.white,
        },
        tabBarIcon: ({ focused }) => (
          <TabIcon routeName={route.name} focused={focused} />
        ),
      })}
    >
      <Tabs.Screen name="index"    options={{ title: 'Home'     }} />
      <Tabs.Screen name="places"   options={{ title: 'Places'   }} />
      <Tabs.Screen name="saved"    options={{ title: 'Saved'    }} />
      <Tabs.Screen name="bookings" options={{ title: 'Bookings' }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'flex-start',
    width: 56,
    paddingTop: 4,
    gap: 3,
  },
  indicator: {
    width: 28,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'transparent',
  },
  indicatorActive: {
    backgroundColor: colors.yellow,
  },
});
