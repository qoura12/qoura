import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, layout } from '@/src/constants/theme';
import { Booking, BookingStatus, useBookings } from '@/src/store/BookingContext';
import { useAppTranslation } from '@/src/hooks/useAppTranslation';
import { AppText as Text } from '@/src/components/AppText';

const statusStyles: Record<BookingStatus, { bg: string; fg: string }> = {
  Pending: { bg: colors.pendingBg, fg: colors.pendingText },
  Confirmed: { bg: colors.green, fg: colors.confirmedText },
  Declined: { bg: colors.red, fg: colors.declinedText },
  Cancelled: { bg: colors.surface, fg: colors.muted },
};

export default function BookingsScreen() {
  const { bookings, cancelBooking } = useBookings();
  const { t, textDirection } = useAppTranslation();
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');
  const [voucher, setVoucher] = useState<Booking | null>(null);

  const visibleBookings = useMemo(
    () => bookings.filter((item) => item.bucket === tab),
    [bookings, tab]
  );

  const handleAction = async (item: Booking) => {
    if (item.status === 'Pending') {
      try {
        await cancelBooking(item.reference);
      } catch (error) {
        Alert.alert(
          t.myBookingsTitle,
          error instanceof Error ? error.message : t.apiActionFailed
        );
      }
    } else if (item.status === 'Confirmed') {
      setVoucher(item);
    } else if (item.status === 'Declined') {
      router.push({ pathname: '/booking/request', params: { id: item.placeId } });
    } else {
      router.push({ pathname: '/place/[id]', params: { id: item.placeId } });
    }
  };

  const actionLabel = (status: BookingStatus) => {
    if (status === 'Pending') return t.actionCancelRequest;
    if (status === 'Confirmed') return t.actionViewVoucher;
    if (status === 'Declined') return t.actionChooseDate;
    return t.actionViewPlace;
  };
  const statusLabel = (status: BookingStatus) => ({
    Pending: t.statusPending,
    Confirmed: t.statusConfirmed,
    Declined: t.statusDeclined,
    Cancelled: t.statusCancelled,
  })[status];

  return (
    <SafeAreaView style={[styles.safe, { direction: textDirection }]} edges={['top']}>
      <ScrollView
        nestedScrollEnabled
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>{t.myBookingsTitle}</Text>

        <View style={styles.switch}>
          <Pressable
            onPress={() => setTab('upcoming')}
            style={[styles.switchTab, tab === 'upcoming' && styles.switchTabActive]}
          >
            <Text style={tab === 'upcoming' ? styles.switchTextActive : styles.switchTextInactive}>
              {t.upcoming}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setTab('past')}
            style={[styles.switchTab, tab === 'past' && styles.switchTabActive]}
          >
            <Text style={tab === 'past' ? styles.switchTextActive : styles.switchTextInactive}>
              {t.past}
            </Text>
          </Pressable>
        </View>

        {visibleBookings.length ? (
          visibleBookings.map((item) => {
            const pill = statusStyles[item.status];
            return (
              <View key={item.reference} style={styles.card}>
                <View style={styles.cardHeading}>
                  <Text style={styles.place}>{item.placeName}</Text>
                  <View style={[styles.status, { backgroundColor: pill.bg }]}>
                    <Text style={[styles.statusText, { color: pill.fg }]}>
                      {statusLabel(item.status)}
                    </Text>
                  </View>
                </View>
                <Text style={styles.date}>
                  {item.date} · {item.time} · {item.people} {t.peopleUnit}
                </Text>
                {item.status === 'Declined' ? (
                  <Text style={styles.notice}>{t.fullyBookedNotice}</Text>
                ) : null}
                <Pressable style={styles.action} onPress={() => handleAction(item)}>
                  <Text style={styles.actionText}>{actionLabel(item.status)}</Text>
                </Pressable>
              </View>
            );
          })
        ) : (
          <View style={styles.empty}>
            <Ionicons name="calendar-outline" size={38} color={colors.muted} />
            <Text style={styles.emptyText}>
              {tab === 'upcoming' ? t.noUpcomingBookings : t.noPastBookings}
            </Text>
          </View>
        )}
      </ScrollView>

      <Modal
        visible={voucher !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setVoucher(null)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setVoucher(null)}>
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <View style={styles.voucherIconWrap}>
              <Ionicons name="qr-code-outline" size={44} color={colors.navy} />
            </View>
            <Text style={styles.modalTitle}>{voucher?.placeName}</Text>
            <Text style={styles.modalRef}>{t.referencePrefix} {voucher?.reference}</Text>
            <Text style={styles.modalMeta}>
              {voucher?.date} · {voucher?.time} · {voucher?.people} {t.peopleUnit}
            </Text>
            <Pressable style={styles.modalButton} onPress={() => setVoucher(null)}>
              <Text style={styles.modalButtonText}>{t.closeVoucher}</Text>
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
  switch: {
    flexDirection: 'row',
    borderRadius: 30,
    backgroundColor: colors.surface,
    padding: 4,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  switchTab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
    borderRadius: 25,
  },
  switchTabActive: { backgroundColor: colors.navy },
  switchTextActive: { color: colors.white, fontWeight: '700' },
  switchTextInactive: { color: colors.muted, fontWeight: '600' },
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 22,
    padding: 16,
    marginBottom: 15,
  },
  cardHeading: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  place: { flex: 1, color: colors.navy, fontSize: 16, fontWeight: '800' },
  status: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 18 },
  statusText: { fontWeight: '700', fontSize: 12 },
  date: { color: colors.muted, marginTop: 10, fontSize: 14 },
  notice: { color: colors.declinedText, marginTop: 8, fontSize: 13 },
  action: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 25,
    alignItems: 'center',
    paddingVertical: 12,
    marginTop: 15,
  },
  actionText: { color: colors.navy, fontWeight: '700' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 60, gap: 8 },
  emptyText: { color: colors.muted, fontSize: 15 },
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
  voucherIconWrap: {
    width: 78,
    height: 78,
    borderRadius: 20,
    backgroundColor: colors.paleBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  modalTitle: { color: colors.navy, fontSize: 18, fontWeight: '800', textAlign: 'center' },
  modalRef: { color: colors.navy, fontWeight: '700', marginTop: 6 },
  modalMeta: { color: colors.muted, marginTop: 6, marginBottom: 18 },
  modalButton: {
    backgroundColor: colors.navy,
    borderRadius: 20,
    paddingVertical: 13,
    paddingHorizontal: 28,
  },
  modalButtonText: { color: colors.white, fontWeight: '700' },
});
