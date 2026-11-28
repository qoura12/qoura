import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PlaceCard } from '@/src/components/PlaceCard';
import { colors, layout } from '@/src/constants/theme';
import { places } from '@/src/data/places';
import { useBookings } from '@/src/store/BookingContext';

const categories = ['All', 'Restaurants', 'Hotels', 'Activities'] as const;

export default function PlacesScreen() {
  const {
    city,
    placesFilter: filter,
    setPlacesFilter: setFilter,
    placesQuery: query,
    setPlacesQuery: setQuery,
  } = useBookings();
  const [topRatedOnly, setTopRatedOnly] = useState(false);
  const [openNowOnly, setOpenNowOnly] = useState(false);

  const visiblePlaces = useMemo(
    () =>
      places.filter((place) => {
        if (place.city !== city) return false;
        const matchesCategory = filter === 'All' || place.category === filter;
        const matchesTopRated = !topRatedOnly || Number(place.rating) >= 4.7;
        const matchesOpen = !openNowOnly || place.isOpen;
        const matchesQuery = `${place.name} ${place.type} ${place.area}`
          .toLowerCase()
          .includes(query.trim().toLowerCase());
        return matchesCategory && matchesTopRated && matchesOpen && matchesQuery;
      }),
    [city, filter, openNowOnly, query, topRatedOnly]
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        nestedScrollEnabled
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.headerRow}>
          <Pressable
            style={styles.back}
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
          >
            <Ionicons name="chevron-back" size={22} color={colors.navy} />
          </Pressable>
          <Text style={styles.title}>{filter === 'All' ? 'Places' : filter}</Text>
        </View>
        <Text style={styles.subtitle}>
          {city} · {visiblePlaces.length} places
        </Text>

        <View style={styles.searchWrap}>
          <Ionicons name="search" size={18} color={colors.muted} style={styles.searchIcon} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search places"
            placeholderTextColor={colors.muted}
            style={styles.search}
          />
          {query ? (
            <Pressable hitSlop={8} onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={18} color={colors.muted} />
            </Pressable>
          ) : null}
        </View>

        <View style={styles.filters}>
          {categories.map((item) => {
            const active = filter === item;
            return (
              <Pressable
                key={item}
                onPress={() => setFilter(item)}
                style={[styles.filter, active && styles.filterActive]}
              >
                <Text style={[styles.filterText, active && styles.filterTextActive]}>{item}</Text>
              </Pressable>
            );
          })}
          <Pressable
            onPress={() => setTopRatedOnly((prev) => !prev)}
            style={[styles.filter, topRatedOnly && styles.filterActive]}
          >
            <Text style={[styles.filterText, topRatedOnly && styles.filterTextActive]}>
              Top rated
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setOpenNowOnly((prev) => !prev)}
            style={[styles.filter, openNowOnly && styles.filterActive]}
          >
            <Text style={[styles.filterText, openNowOnly && styles.filterTextActive]}>
              Open now
            </Text>
          </Pressable>
        </View>

        {visiblePlaces.length ? (
          visiblePlaces.map((place) => <PlaceCard key={place.id} place={place} />)
        ) : (
          <View style={styles.empty}>
            <Ionicons name="search-outline" size={34} color={colors.muted} />
            <Text style={styles.emptyText}>No places match your filters.</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white },
  content: { padding: layout.page, paddingTop: 12, paddingBottom: layout.bottomSpace, backgroundColor: colors.white },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  back: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.paleBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { color: colors.navy, fontSize: 28, fontWeight: '800' },
  subtitle: { color: colors.muted, fontSize: 15, marginTop: 8, marginBottom: 14 },
  searchWrap: {
    height: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  searchIcon: { marginRight: 8 },
  search: { flex: 1, color: colors.text, fontSize: 14 },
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
  empty: { paddingVertical: 50, alignItems: 'center', gap: 8 },
  emptyText: { color: colors.muted, fontSize: 15 },
});
