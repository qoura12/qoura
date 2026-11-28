import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, layout } from '@/src/constants/theme';
import { places } from '@/src/data/places';
import { useBookings } from '@/src/store/BookingContext';

export default function BookingRequestScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const place = places.find((item) => item.id === id);
  const { addBooking, user } = useBookings();
  const [people, setPeople] = useState(4);
  const [name, setName] = useState(user.isGuest ? '' : user.name);
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState('Sat, 5 Dec 2026');
  const [time, setTime] = useState('19:30');
  const [error, setError] = useState<string | null>(null);

  if (!place) {
    return (
      <SafeAreaView style={styles.missing}>
        <Text style={styles.title}>Place not found</Text>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.link}>Go back</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const submit = () => {
    if (!date.trim() || !time.trim()) {
      setError('Please enter a valid date and time.');
      return;
    }
    if (!name.trim() || phone.trim().length < 7) {
      setError('Enter your full name and a valid phone number (at least 7 digits).');
      return;
    }
    setError(null);
    const booking = addBooking({
      placeId: place.id,
      placeName: place.name,
      date: date.trim(),
      time: time.trim(),
      people,
    });
    router.push({
      pathname: '/booking/confirmation',
      params: {
        id: place.id,
        people: String(people),
        date: date.trim(),
        time: time.trim(),
        reference: booking.reference,
      },
    });
  };

  return (
    <SafeAreaView style={styles.page}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          nestedScrollEnabled
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.heading}>
            <Pressable onPress={() => router.back()} style={styles.back}>
              <Ionicons name="chevron-back" size={22} color={colors.navy} />
            </Pressable>
            <Text style={styles.title}>Request booking</Text>
          </View>

          <View style={styles.placeCard}>
            <View style={[styles.thumb, { backgroundColor: place.color }]}>
              <Ionicons name="image-outline" size={26} color={colors.placeholderIcon} />
            </View>
            <View style={styles.placeInfo}>
              <Text style={styles.placeName}>{place.name}</Text>
              <Text style={styles.subtitle}>
                {place.type} · {place.city}
              </Text>
            </View>
          </View>

          <View style={styles.dateRow}>
            <View style={{ flex: 1.2 }}>
              <Text style={styles.label}>Date</Text>
              <TextInput
                value={date}
                onChangeText={setDate}
                style={styles.input}
                placeholderTextColor={colors.muted}
              />
            </View>
            <View style={{ flex: 0.8 }}>
              <Text style={styles.label}>Time</Text>
              <TextInput
                value={time}
                onChangeText={setTime}
                style={styles.input}
                placeholderTextColor={colors.muted}
              />
            </View>
          </View>

          <View style={styles.peopleRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Number of people</Text>
              <Text style={styles.subtitle}>Adults and children</Text>
            </View>
            <Pressable
              onPress={() => setPeople((count) => Math.max(1, count - 1))}
              style={styles.stepper}
            >
              <Ionicons name="remove" size={20} color={colors.navy} />
            </Pressable>
            <Text style={styles.count}>{people}</Text>
            <Pressable
              onPress={() => setPeople((count) => Math.min(20, count + 1))}
              style={styles.stepper}
            >
              <Ionicons name="add" size={20} color={colors.navy} />
            </Pressable>
          </View>

          <Text style={styles.label}>Full name</Text>
          <TextInput
            value={name}
            onChangeText={(val) => {
              setName(val);
              if (error) setError(null);
            }}
            placeholder="Your full name"
            placeholderTextColor={colors.muted}
            style={styles.input}
            autoComplete="name"
          />

          <Text style={[styles.label, { marginTop: 16 }]}>Phone</Text>
          <TextInput
            value={phone}
            onChangeText={(val) => {
              setPhone(val);
              if (error) setError(null);
            }}
            placeholder="+20 100 000 0000"
            placeholderTextColor={colors.muted}
            style={styles.input}
            keyboardType="phone-pad"
            autoComplete="tel"
          />

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <Text style={styles.note}>
            This is a request, not a confirmed booking. The venue will reply as soon as possible.
          </Text>
        </ScrollView>

        <View style={styles.footer}>
          <Pressable onPress={submit} style={styles.submit}>
            <Text style={styles.submitText}>Send request</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  flex: { flex: 1 },
  content: { padding: layout.page, paddingTop: 12, paddingBottom: 25 },
  heading: { flexDirection: 'row', alignItems: 'center', marginBottom: 18 },
  back: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.paleBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  title: { color: colors.navy, fontSize: 25, fontWeight: '800' },
  placeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    padding: 10,
    marginBottom: 22,
  },
  thumb: {
    width: 72,
    height: 72,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeInfo: { flex: 1, marginLeft: 13 },
  placeName: { color: colors.navy, fontSize: 16, fontWeight: '800' },
  subtitle: { color: colors.muted, fontSize: 14, marginTop: 4 },
  dateRow: { flexDirection: 'row', gap: 12 },
  label: { color: colors.navy, fontWeight: '700', fontSize: 15, marginBottom: 7 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    minHeight: 52,
    paddingHorizontal: 14,
    color: colors.text,
    fontSize: 15,
  },
  peopleRow: { flexDirection: 'row', alignItems: 'center', marginTop: 20, marginBottom: 20, gap: 11 },
  stepper: {
    width: 43,
    height: 43,
    borderWidth: 1,
    borderColor: colors.navy,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  count: { color: colors.navy, fontSize: 22, fontWeight: '800', minWidth: 22, textAlign: 'center' },
  error: {
    color: colors.danger,
    backgroundColor: colors.red,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    fontSize: 13,
    marginTop: 14,
  },
  note: { color: colors.muted, fontSize: 14, lineHeight: 21, marginTop: 18 },
  footer: {
    paddingHorizontal: layout.page,
    paddingTop: 10,
    paddingBottom: 14,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  submit: {
    backgroundColor: colors.yellow,
    borderRadius: 24,
    alignItems: 'center',
    paddingVertical: 16,
  },
  submitText: { color: colors.navy, fontWeight: '800', fontSize: 17 },
  missing: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white },
  link: { color: colors.navy, padding: 12, fontWeight: '700' },
});
