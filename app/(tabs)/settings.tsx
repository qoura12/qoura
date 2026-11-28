import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, layout } from '@/src/constants/theme';
import { Currency, Language, useBookings } from '@/src/store/BookingContext';

const languages: Language[] = ['English', 'العربية', 'Deutsch', 'Русский'];
const currencies: Currency[] = ['EGP', 'USD', 'EUR'];

export default function SettingsScreen() {
  const {
    user,
    language,
    setLanguage,
    currency,
    setCurrency,
    notificationsEnabled,
    toggleNotifications,
  } = useBookings();
  const [helpOpen, setHelpOpen] = useState(false);

  const cycleCurrency = () => {
    const idx = currencies.indexOf(currency);
    setCurrency(currencies[(idx + 1) % currencies.length]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        nestedScrollEnabled
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Settings</Text>

        <View style={styles.profile}>
          <View style={styles.avatar}>
            <Text style={styles.initials}>{user.initials}</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.name}>{user.name}</Text>
            <Text style={styles.email}>{user.email}</Text>
          </View>
        </View>

        <Text style={styles.label}>Language</Text>
        <View style={styles.group}>
          {languages.map((item, index) => (
            <Pressable
              key={item}
              onPress={() => setLanguage(item)}
              style={[styles.row, index !== languages.length - 1 && styles.divider]}
            >
              <Text style={styles.rowTitle}>{item}</Text>
              {language === item ? (
                <Ionicons name="checkmark" size={20} color={colors.navy} />
              ) : null}
            </Pressable>
          ))}
        </View>

        <View style={[styles.group, { marginTop: 18 }]}>
          <Pressable style={[styles.row, styles.divider]} onPress={cycleCurrency}>
            <Text style={styles.rowTitle}>Currency</Text>
            <View style={styles.rowRight}>
              <Text style={styles.rowValue}>{currency}</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.muted} />
            </View>
          </Pressable>

          <Pressable style={[styles.row, styles.divider]} onPress={toggleNotifications}>
            <Text style={styles.rowTitle}>Notifications</Text>
            <View style={styles.rowRight}>
              <Text style={styles.rowValue}>{notificationsEnabled ? 'On' : 'Off'}</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.muted} />
            </View>
          </Pressable>

          <Pressable style={styles.row} onPress={() => setHelpOpen(true)}>
            <Text style={styles.rowTitle}>Help &amp; support</Text>
            <Ionicons name="chevron-forward" size={16} color={colors.muted} />
          </Pressable>
        </View>

        <Pressable style={styles.logout} onPress={() => router.replace('/(auth)/login')}>
          <Text style={styles.logoutText}>Log out</Text>
        </Pressable>
      </ScrollView>

      <Modal
        visible={helpOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setHelpOpen(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setHelpOpen(false)}>
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <Ionicons name="help-circle-outline" size={38} color={colors.navy} />
            <Text style={styles.modalTitle}>Help &amp; Support</Text>
            <Text style={styles.modalBody}>
              Need assistance with a booking in Hurghada or Sharm El-Sheikh? Contact Qoura support
              at support@qoura.app.
            </Text>
            <Pressable style={styles.modalBtn} onPress={() => setHelpOpen(false)}>
              <Text style={styles.modalBtnText}>Got it</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white },
  content: { padding: layout.page, paddingTop: 12, paddingBottom: layout.bottomSpace, backgroundColor: colors.white },
  title: { color: colors.navy, fontSize: 28, fontWeight: '800', marginBottom: 18 },
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 22,
    marginBottom: 22,
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 13,
  },
  profileInfo: { flex: 1 },
  initials: { color: colors.yellow, fontSize: 20, fontWeight: '800' },
  name: { color: colors.navy, fontSize: 17, fontWeight: '800' },
  email: { color: colors.muted, marginTop: 3 },
  label: { color: colors.navy, fontSize: 16, fontWeight: '700', marginBottom: 9 },
  group: { borderWidth: 1, borderColor: colors.border, borderRadius: 20, overflow: 'hidden' },
  row: {
    minHeight: 55,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  rowTitle: { color: colors.navy, fontSize: 15, fontWeight: '500' },
  rowRight: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  rowValue: { color: colors.muted, fontSize: 14 },
  logout: {
    marginTop: 18,
    borderWidth: 1,
    borderColor: colors.dangerBorder,
    borderRadius: 25,
    alignItems: 'center',
    paddingVertical: 14,
  },
  logoutText: { color: colors.danger, fontWeight: '700', fontSize: 16 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(16, 47, 112, 0.3)',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 22,
    alignItems: 'center',
  },
  modalTitle: { color: colors.navy, fontSize: 18, fontWeight: '800', marginTop: 10 },
  modalBody: {
    color: colors.muted,
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 20,
    marginTop: 8,
    marginBottom: 18,
  },
  modalBtn: {
    backgroundColor: colors.navy,
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 28,
  },
  modalBtnText: { color: colors.white, fontWeight: '700' },
});
