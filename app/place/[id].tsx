import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, layout } from '@/src/constants/theme';
import { formatPlacePrice, translations } from '@/src/constants/i18n';
import { places } from '@/src/data/places';
import { useBookings } from '@/src/store/BookingContext';

export default function PlaceDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const place = places.find((item) => item.id === id);
  const { isFavorite, toggleFavorite, language, currency } = useBookings();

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

  const saved = isFavorite(place.id);
  const t = translations[language];
  const price = formatPlacePrice(place.priceEgp, place.priceUnit, currency, t);
  const openInMaps = () => {
    const query = encodeURIComponent(`${place.name}, ${place.area}, ${place.city}, Egypt`);
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`);
  };

  return (
    <SafeAreaView style={styles.page} edges={['bottom']}>
      <ScrollView
        nestedScrollEnabled
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.hero, { backgroundColor: place.color }]}>
          <Pressable style={styles.back} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={22} color={colors.navy} />
          </Pressable>
          <Ionicons name="image-outline" size={44} color={colors.placeholderIcon} />
          <Pressable style={styles.favorite} onPress={() => toggleFavorite(place.id)}>
            <Ionicons
              name={saved ? 'heart' : 'heart-outline'}
              size={22}
              color={saved ? colors.yellow : colors.navy}
            />
          </Pressable>
          <View style={styles.captionPill}>
            <Text style={styles.caption}>{place.caption}</Text>
          </View>
        </View>

        <View style={styles.thumbnails}>
          {[colors.softYellow, colors.softGreen, colors.softLavender, colors.navy].map(
            (color, index) => (
              <View key={index} style={[styles.thumb, { backgroundColor: color }]}>
                {index === 3 ? (
                  <Text style={styles.moreCount}>+12</Text>
                ) : (
                  <Ionicons name="image-outline" size={20} color={colors.placeholderIcon} />
                )}
              </View>
            )
          )}
        </View>

        <View style={styles.body}>
          <Text style={styles.title}>{place.name}</Text>
          <View style={styles.metaRow}>
            <Ionicons name="star" size={14} color={colors.yellow} />
            <Text style={styles.meta}>
              <Text style={styles.bold}>{place.rating}</Text> ({place.reviews} reviews) ·{' '}
              {place.type} · {price}
            </Text>
          </View>
          <Text style={styles.description}>{place.description}</Text>

          <View style={styles.infoRow}>
            <View style={styles.infoCard}>
              <Text style={styles.infoLabel}>Open today</Text>
              <Text style={styles.bold}>{place.hours}</Text>
            </View>
            <Pressable style={styles.infoCard} onPress={openInMaps}>
              <Text style={styles.infoLabel}>
                {place.area}, {place.city}
              </Text>
              <View style={styles.mapLinkRow}>
                <Text style={styles.bold}>Open in Maps</Text>
                <Ionicons name="chevron-forward" size={15} color={colors.navy} />
              </View>
            </Pressable>
          </View>

          <Text style={styles.section}>Reviews</Text>
          <View style={styles.review}>
            <View style={styles.reviewHeader}>
              <Text style={styles.bold}>{place.reviewAuthor}</Text>
              <View style={styles.reviewRatingRow}>
                <Ionicons name="star" size={14} color={colors.yellow} />
                <Text style={styles.bold}>{place.reviewRating}</Text>
              </View>
            </View>
            <Text style={styles.reviewText}>{place.reviewText}</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          style={styles.bookButton}
          onPress={() => router.push({ pathname: '/booking/request', params: { id: place.id } })}
        >
          <Text style={styles.bookText}>Request booking</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  content: { paddingBottom: 18 },
  hero: { height: 256, alignItems: 'center', justifyContent: 'center' },
  back: {
    position: 'absolute',
    top: 44,
    left: 20,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  favorite: {
    position: 'absolute',
    top: 44,
    right: 20,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  captionPill: {
    position: 'absolute',
    bottom: 12,
    left: 16,
    backgroundColor: colors.white,
    borderRadius: 14,
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  caption: { color: colors.navy, fontWeight: '700', fontSize: 12 },
  thumbnails: {
    flexDirection: 'row',
    gap: 9,
    paddingHorizontal: layout.page,
    paddingVertical: 12,
  },
  thumb: {
    flex: 1,
    height: 64,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreCount: { color: colors.white, fontSize: 16, fontWeight: '800' },
  body: { paddingHorizontal: layout.page },
  title: { color: colors.navy, fontSize: 25, lineHeight: 31, fontWeight: '800' },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 6 },
  meta: { color: colors.muted, fontSize: 14, lineHeight: 20, flex: 1 },
  bold: { color: colors.navy, fontWeight: '800' },
  description: { color: colors.text, fontSize: 15, lineHeight: 23, marginTop: 14 },
  infoRow: { flexDirection: 'row', gap: 10, marginTop: 16 },
  infoCard: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: 12,
    gap: 4,
  },
  infoLabel: { color: colors.muted, fontSize: 13 },
  mapLinkRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  section: { color: colors.navy, fontSize: 19, fontWeight: '800', marginTop: 20, marginBottom: 9 },
  review: { borderWidth: 1, borderColor: colors.border, borderRadius: 19, padding: 14 },
  reviewHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  reviewRatingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  reviewText: { color: colors.text, fontSize: 14, lineHeight: 21, marginTop: 6 },
  footer: {
    paddingHorizontal: layout.page,
    paddingTop: 10,
    paddingBottom: 14,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.white,
  },
  bookButton: {
    backgroundColor: colors.yellow,
    borderRadius: 24,
    alignItems: 'center',
    paddingVertical: 16,
  },
  bookText: { color: colors.navy, fontSize: 17, fontWeight: '800' },
  missing: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white },
  link: { color: colors.navy, padding: 12, fontWeight: '700' },
});
