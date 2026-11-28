import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, layout } from '@/src/constants/theme';
import { places } from '@/src/data/places';

export default function BookingConfirmationScreen() {
  const { id, people, date, time, reference } = useLocalSearchParams<{
    id?: string;
    people?: string;
    date?: string;
    time?: string;
    reference?: string;
  }>();
  const place = places.find((item) => item.id === id);

  return (
    <SafeAreaView style={styles.page}>
      <View style={styles.center}>
        <View style={styles.check}>
          <Ionicons name="checkmark" size={48} color={colors.navy} />
        </View>
        <Text style={styles.title}>Request sent!</Text>
        <Text style={styles.subtitle}>
          We&apos;ll notify you as soon as{'\n'}
          {place?.name ?? 'the venue'} responds.
        </Text>
      </View>

      <View style={styles.details}>
        <Row label="Reference" value={reference ?? '—'} />
        <Row label="Date" value={date ?? '—'} />
        <Row label="Time" value={time ?? '—'} />
        <Row label="People" value={people ?? '—'} />
        <View style={[styles.row, styles.lastRow]}>
          <Text style={styles.label}>Status</Text>
          <View style={styles.pendingPill}>
            <Text style={styles.pendingText}>Pending</Text>
          </View>
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable style={styles.primary} onPress={() => router.replace('/(tabs)/bookings')}>
          <Text style={styles.primaryText}>View my bookings</Text>
        </Pressable>
        <Pressable style={styles.secondary} onPress={() => router.replace('/(tabs)')}>
          <Text style={styles.secondaryText}>Back to home</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: colors.white,
    padding: layout.page,
    justifyContent: 'space-between',
  },
  center: { alignItems: 'center', paddingTop: 28 },
  check: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.yellow,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 22,
  },
  title: { color: colors.navy, fontSize: 29, fontWeight: '800' },
  subtitle: {
    color: colors.muted,
    textAlign: 'center',
    fontSize: 16,
    lineHeight: 24,
    marginTop: 8,
  },
  details: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 22,
    paddingHorizontal: 16,
  },
  row: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  lastRow: { borderBottomWidth: 0 },
  label: { color: colors.muted, fontSize: 15 },
  value: { color: colors.navy, fontWeight: '800', fontSize: 15 },
  pendingPill: {
    backgroundColor: colors.pendingBg,
    borderRadius: 18,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  pendingText: { color: colors.pendingText, fontWeight: '700', fontSize: 13 },
  actions: { gap: 11, paddingBottom: 10 },
  primary: {
    backgroundColor: colors.navy,
    borderRadius: 22,
    paddingVertical: 16,
    alignItems: 'center',
  },
  primaryText: { color: colors.white, fontWeight: '800', fontSize: 17 },
  secondary: {
    borderWidth: 1,
    borderColor: colors.navy,
    borderRadius: 22,
    paddingVertical: 16,
    alignItems: 'center',
  },
  secondaryText: { color: colors.navy, fontWeight: '800', fontSize: 17 },
});
