import { Link, Stack } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { colors } from '@/src/constants/theme';
import { translations } from '@/src/constants/i18n';
import { useBookings } from '@/src/store/BookingContext';
import { AppText as Text } from '@/src/components/AppText';

export default function NotFoundScreen() {
  const { language } = useBookings();
  const t = translations[language];

  return (
    <>
      <Stack.Screen options={{ title: t.notFoundTitle }} />
      <View style={styles.container}>
        <Text style={styles.title}>{t.notFoundTitle}</Text>
        <Link href="/" style={styles.link}>{t.returnHome}</Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  title: { color: colors.navy, fontSize: 19, fontWeight: '700', marginBottom: 12 },
  link: { color: colors.navy, textDecorationLine: 'underline' },
});
