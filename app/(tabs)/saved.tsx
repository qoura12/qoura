import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PlaceCard } from '@/src/components/PlaceCard';
import { colors, layout } from '@/src/constants/theme';
import { useBookings } from '@/src/store/BookingContext';
import { getCategoryLabel } from '@/src/constants/i18n';
import { useAppTranslation } from '@/src/hooks/useAppTranslation';
import { AppText as Text } from '@/src/components/AppText';

const categories = ['All', 'Restaurants', 'Hotels', 'Activities'] as const;

export default function SavedScreen() {
  const { favoriteIds, places } = useBookings();
  const { t, textDirection } = useAppTranslation();
  const [filter, setFilter] = useState<(typeof categories)[number]>('All');

  const savedPlaces = useMemo(
    () =>
      places.filter((place) => {
        if (!favoriteIds.includes(place.id)) return false;
        return filter === 'All' || place.category === filter;
      }),
    [favoriteIds, filter, places]
  );

  return (
    <SafeAreaView style={[styles.safe, { direction: textDirection }]} edges={['top']}>
      <ScrollView
        nestedScrollEnabled
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>{t.favoritesTitle}</Text>

        <View style={styles.filters}>
          {categories.map((item) => {
            const active = filter === item;
            return (
              <Pressable
                key={item}
                onPress={() => setFilter(item)}
                style={[styles.filter, active && styles.filterActive]}
              >
                <Text style={[styles.filterText, active && styles.filterTextActive]}>
                  {getCategoryLabel(item, t)}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {savedPlaces.length ? (
          savedPlaces.map((place) => <PlaceCard key={place.id} place={place} />)
        ) : (
          <View style={styles.empty}>
            <Ionicons name="heart-outline" size={38} color={colors.muted} />
            <Text style={styles.emptyTitle}>{t.noSavedTitle}</Text>
            <Text style={styles.emptySubtitle}>
              {t.noSavedSubtitle}
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white },
  content: { padding: layout.page, paddingTop: 12, paddingBottom: layout.bottomSpace, backgroundColor: colors.white },
  title: { color: colors.navy, fontSize: 28, fontWeight: '800', marginBottom: 16 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginBottom: 18 },
  filter: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 25,
    paddingVertical: 10,
    paddingHorizontal: 17,
  },
  filterActive: { backgroundColor: colors.navy, borderColor: colors.navy },
  filterText: { color: colors.navy, fontWeight: '600' },
  filterTextActive: { color: colors.white },
  empty: { flex: 1, paddingVertical: 60, alignItems: 'center', gap: 8 },
  emptyTitle: { color: colors.navy, fontSize: 17, fontWeight: '700' },
  emptySubtitle: { color: colors.muted, fontSize: 14, textAlign: 'center' },
});
