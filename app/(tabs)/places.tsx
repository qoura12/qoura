import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PlaceCard } from '@/src/components/PlaceCard';
import { colors, layout } from '@/src/constants/theme';
import { useBookings } from '@/src/store/BookingContext';
import { getCategoryLabel, getCityLabel, getPlaceTypeLabel } from '@/src/constants/i18n';
import { useAppTranslation } from '@/src/hooks/useAppTranslation';
import { placeTranslations } from '@/src/constants/placeTranslations';
import { AppText as Text, AppTextInput as TextInput } from '@/src/components/AppText';

const categories = ['All', 'Restaurants', 'Hotels', 'Activities'] as const;

export default function PlacesScreen() {
  const {
    city,
    placesFilter: filter,
    setPlacesFilter: setFilter,
    placesQuery: query,
    setPlacesQuery: setQuery,
    places,
  } = useBookings();
  const [topRatedOnly, setTopRatedOnly] = useState(false);
  const [openNowOnly, setOpenNowOnly] = useState(false);
  const { t, language, textDirection } = useAppTranslation();

  const selectCategory = (category: (typeof categories)[number]) => {
    setFilter(category);
  };

  const visiblePlaces = useMemo(
    () =>
      places.filter((place) => {
        if (place.city !== city) return false;
        const matchesCategory = filter === 'All' || place.category === filter;
        const matchesTopRated = !topRatedOnly || Number(place.rating) >= 4.7;
        const matchesOpen = !openNowOnly || place.isOpen;
        const matchesQuery = `${place.name} ${place.type} ${getPlaceTypeLabel(place.type, t)} ${getCategoryLabel(place.category, t)} ${place.area} ${getCityLabel(place.city, t)} ${placeTranslations[language][place.id].description}`
          .toLowerCase()
          .includes(query.trim().toLowerCase());
        return matchesCategory && matchesTopRated && matchesOpen && matchesQuery;
      }),
    [city, filter, language, openNowOnly, places, query, t, topRatedOnly]
  );

  return (
    <SafeAreaView style={[styles.safe, { direction: textDirection }]} edges={['top']}>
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
            <Ionicons
              name={textDirection === 'rtl' ? 'chevron-forward' : 'chevron-back'}
              size={22}
              color={colors.navy}
            />
          </Pressable>
          <Text style={styles.title}>
            {filter === 'All' ? t.placesTitle : getCategoryLabel(filter, t)}
          </Text>
        </View>
        <Text style={styles.subtitle}>
          {getCityLabel(city, t)} · {visiblePlaces.length} {t.placesCountSuffix}
        </Text>

        <View style={styles.searchWrap}>
          <Ionicons name="search" size={18} color={colors.muted} style={styles.searchIcon} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t.searchPlacesPlaceholder}
            placeholderTextColor={colors.muted}
            style={[styles.search, { textAlign: textDirection === 'rtl' ? 'right' : 'left' }]}
          />
          {query ? (
            <Pressable hitSlop={8} onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={18} color={colors.muted} />
            </Pressable>
          ) : null}
        </View>

        <View
          accessibilityRole="radiogroup"
          accessibilityLabel={t.placesTitle}
          style={styles.categoryFilters}
        >
          {categories.map((item) => {
            const active = filter === item;
            return (
              <Pressable
                key={item}
                accessibilityRole="radio"
                accessibilityState={{ checked: active }}
                onPress={() => selectCategory(item)}
                style={[styles.filter, active && styles.filterActive]}
              >
                <Text style={[styles.filterText, active && styles.filterTextActive]}>
                  {getCategoryLabel(item, t)}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <View accessibilityLabel={t.filterTopRated} style={styles.additionalFilters}>
          <View style={styles.toggleRow}>
            <Text style={styles.toggleLabel}>{t.filterTopRated}</Text>
            <Switch
              value={topRatedOnly}
              onValueChange={setTopRatedOnly}
              accessibilityLabel={t.filterTopRated}
              trackColor={{ false: colors.border, true: colors.softGreen }}
              thumbColor={topRatedOnly ? colors.navy : colors.surface}
            />
          </View>
          <View style={styles.toggleRow}>
            <Text style={styles.toggleLabel}>{t.filterOpenNow}</Text>
            <Switch
              value={openNowOnly}
              onValueChange={setOpenNowOnly}
              accessibilityLabel={t.filterOpenNow}
              trackColor={{ false: colors.border, true: colors.softGreen }}
              thumbColor={openNowOnly ? colors.navy : colors.surface}
            />
          </View>
        </View>

        {visiblePlaces.length ? (
          visiblePlaces.map((place) => <PlaceCard key={place.id} place={place} />)
        ) : (
          <View style={styles.empty}>
            <Ionicons name="search-outline" size={34} color={colors.muted} />
            <Text style={styles.emptyText}>{t.noPlacesMatch}</Text>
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
  categoryFilters: { flexDirection: 'row', flexWrap: 'wrap', gap: 9 },
  additionalFilters: { flexDirection: 'row', gap: 12, marginTop: 12, marginBottom: 18 },
  toggleRow: {
    flex: 1,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 12,
    paddingRight: 4,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
  },
  toggleLabel: { color: colors.navy, fontWeight: '600', fontSize: 13 },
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
