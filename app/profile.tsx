import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText as Text, AppTextInput } from '@/src/components/AppText';
import { colors, layout } from '@/src/constants/theme';
import { useAppTranslation } from '@/src/hooks/useAppTranslation';
import { useBookings } from '@/src/store/BookingContext';

export default function ProfileScreen() {
  const { user, bookings, favoriteIds, updateProfile } = useBookings();
  const { t, textDirection } = useAppTranslation();
  const [editOpen, setEditOpen] = useState(false);
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [error, setError] = useState('');
  const upcomingCount = bookings.filter((booking) => booking.bucket === 'upcoming').length;
  const textAlign = textDirection === 'rtl' ? 'right' : 'left';

  const openEditor = () => {
    setName(user.name);
    setEmail(user.email);
    setError('');
    setEditOpen(true);
  };

  const saveProfile = async () => {
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(t.profileValidation);
      return;
    }

    try {
      await updateProfile(name, email);
      setEditOpen(false);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : t.apiActionFailed);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { direction: textDirection }]} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.goBack}
            onPress={() => router.back()}
            style={styles.back}
          >
            <Ionicons
              name={textDirection === 'rtl' ? 'chevron-forward' : 'chevron-back'}
              size={22}
              color={colors.navy}
            />
          </Pressable>
          <Text style={styles.title}>{t.profileTitle}</Text>
        </View>

        <View style={styles.hero}>
          <View style={styles.avatar}>
            <Text style={styles.initials}>{user.initials}</Text>
          </View>
          <Text style={styles.name}>{user.name}</Text>
          <Text style={styles.email}>{user.email}</Text>
          {user.isGuest ? (
            <View style={styles.guestBadge}>
              <Text style={styles.guestText}>{t.guestAccount}</Text>
            </View>
          ) : null}
          <Pressable style={styles.editButton} onPress={openEditor}>
            <Ionicons name="create-outline" size={18} color={colors.white} />
            <Text style={styles.editButtonText}>{t.editProfile}</Text>
          </Pressable>
        </View>

        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{upcomingCount}</Text>
            <Text style={styles.statLabel}>{t.upcomingTrips}</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>{favoriteIds.length}</Text>
            <Text style={styles.statLabel}>{t.savedPlacesCount}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>{t.personalInformation}</Text>
        <View style={styles.infoCard}>
          <InfoRow
            icon="person-outline"
            label={t.nameLabel}
            value={user.name}
            textAlign={textAlign}
          />
          <View style={styles.divider} />
          <InfoRow
            icon="mail-outline"
            label={t.emailLabel}
            value={user.email}
            textAlign={textAlign}
          />
        </View>
      </ScrollView>

      <Modal
        visible={editOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setEditOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { direction: textDirection }]}>
            <Text style={styles.modalTitle}>{t.editProfile}</Text>
            <Text style={styles.inputLabel}>{t.nameLabel}</Text>
            <AppTextInput
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
              style={[styles.input, { textAlign }]}
            />
            <Text style={styles.inputLabel}>{t.emailLabel}</Text>
            <AppTextInput
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              style={[styles.input, { textAlign }]}
            />
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <View style={styles.modalActions}>
              <Pressable
                style={styles.cancelButton}
                onPress={() => setEditOpen(false)}
              >
                <Text style={styles.cancelText}>{t.cancel}</Text>
              </Pressable>
              <Pressable style={styles.saveButton} onPress={saveProfile}>
                <Text style={styles.saveText}>{t.saveChanges}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function InfoRow({
  icon,
  label,
  value,
  textAlign,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  value: string;
  textAlign: 'left' | 'right';
}) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIcon}>
        <Ionicons name={icon} size={19} color={colors.navy} />
      </View>
      <View style={styles.infoText}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={[styles.infoValue, { textAlign }]}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white },
  content: {
    padding: layout.page,
    paddingTop: 12,
    paddingBottom: layout.bottomSpace,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 },
  back: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.paleBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { color: colors.navy, fontSize: 26, fontWeight: '800' },
  hero: {
    alignItems: 'center',
    padding: 22,
    borderRadius: 24,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 13,
  },
  initials: { color: colors.yellow, fontSize: 29, fontWeight: '800' },
  name: { color: colors.navy, fontSize: 20, fontWeight: '800' },
  email: { color: colors.muted, fontSize: 14, marginTop: 4 },
  guestBadge: {
    backgroundColor: colors.paleBlue,
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginTop: 10,
  },
  guestText: { color: colors.navy, fontSize: 12, fontWeight: '700' },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: colors.navy,
    borderRadius: 22,
    paddingVertical: 11,
    paddingHorizontal: 18,
    marginTop: 17,
  },
  editButtonText: { color: colors.white, fontWeight: '700' },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    paddingVertical: 17,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
  },
  stat: { flex: 1, alignItems: 'center', paddingHorizontal: 8 },
  statValue: { color: colors.navy, fontSize: 22, fontWeight: '800' },
  statLabel: { color: colors.muted, fontSize: 12, textAlign: 'center', marginTop: 4 },
  statDivider: { width: 1, height: 38, backgroundColor: colors.border },
  sectionTitle: {
    color: colors.navy,
    fontSize: 18,
    fontWeight: '800',
    marginTop: 24,
    marginBottom: 10,
  },
  infoCard: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    paddingHorizontal: 15,
  },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 15 },
  infoIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: colors.paleBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoText: { flex: 1 },
  infoLabel: { color: colors.muted, fontSize: 12 },
  infoValue: { color: colors.navy, fontWeight: '700', fontSize: 15, marginTop: 3 },
  divider: { height: 1, backgroundColor: colors.border },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(16, 47, 112, 0.3)',
    justifyContent: 'center',
    padding: 22,
  },
  modalCard: {
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 22,
  },
  modalTitle: { color: colors.navy, fontSize: 20, fontWeight: '800', marginBottom: 18 },
  inputLabel: { color: colors.navy, fontWeight: '700', marginBottom: 7, marginTop: 10 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    minHeight: 50,
    paddingHorizontal: 13,
    color: colors.navy,
  },
  error: { color: colors.danger, fontSize: 13, marginTop: 12 },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 22 },
  cancelButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    paddingVertical: 13,
  },
  cancelText: { color: colors.navy, fontWeight: '700' },
  saveButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.navy,
    borderRadius: 18,
    paddingVertical: 13,
  },
  saveText: { color: colors.white, fontWeight: '700' },
});
