import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Image, StyleSheet, View } from 'react-native';
import { AppText } from '@/src/components/AppText';
import { colors } from '@/src/constants/theme';
import { useBookings } from '@/src/store/BookingContext';

export default function StartupScreen() {
  const { language } = useBookings();
  const [opacity] = useState(() => new Animated.Value(0));
  const [scale] = useState(() => new Animated.Value(0.88));

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        damping: 14,
        stiffness: 150,
        useNativeDriver: true,
      }),
    ]).start();

    const timer = setTimeout(() => {
      router.replace('/(auth)/login');
    }, 1700);

    return () => clearTimeout(timer);
  }, [opacity, scale]);

  return (
    <View style={styles.screen}>
      <Animated.View style={[styles.brand, { opacity, transform: [{ scale }] }]}>
        <Image
          source={require('../assets/images/logo.png')}
          style={styles.logo}
          resizeMode="contain"
          accessibilityLabel="Qoura"
        />
        <AppText style={styles.name}>
          {language === 'العربية' ? 'قوره' : 'Qoura'}
        </AppText>
      </Animated.View>
      <View style={styles.footer}>
        <View style={styles.accent} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: { alignItems: 'center' },
  logo: { width: 184, height: 142 },
  name: {
    color: colors.navy,
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 0.4,
    marginTop: 8,
  },
  footer: { position: 'absolute', bottom: 42, alignItems: 'center' },
  accent: { width: 34, height: 4, borderRadius: 2, backgroundColor: colors.yellow },
});
