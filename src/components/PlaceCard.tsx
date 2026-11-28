import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { colors } from '@/src/constants/theme';
import { formatPlacePrice, getPlaceTypeLabel, translations } from '@/src/constants/i18n';
import { Place } from '@/src/data/places';
import { useBookings } from '@/src/store/BookingContext';
import { AppText as Text } from '@/src/components/AppText';

type Props = {
  place: Place;
  variant?: 'list' | 'popular';
};

export function PlaceCard({ place, variant = 'list' }: Props) {
  const { isFavorite, toggleFavorite, language, currency } = useBookings();
  const saved = isFavorite(place.id);
  const t = translations[language];
  const price = formatPlacePrice(place.priceEgp, place.priceUnit, currency, t);
  const compactPrice = formatPlacePrice(place.priceEgp, place.priceUnit, currency, t, false);

  const openDetails = () =>
    router.push({ pathname: '/place/[id]', params: { id: place.id } });

  if (variant === 'popular') {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${t.viewPlace} ${place.name}`}
        onPress={openDetails}
        style={styles.popularCard}
      >
        <View style={[styles.popularImage, { backgroundColor: place.color }]}>
          <Ionicons name="image-outline" size={34} color={colors.placeholderIcon} />
        </View>
        <View style={styles.popularBody}>
          <Text style={styles.popularName} numberOfLines={1}>
            {place.name}
          </Text>
          <View style={styles.popularMetaRow}>
            <Ionicons name="star" size={14} color={colors.yellow} />
            <Text style={styles.rating}>
              <Text style={styles.ratingBold}>{place.rating}</Text> ({place.reviews}) · {compactPrice}
            </Text>
          </View>
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${t.viewPlace} ${place.name}`}
      onPress={openDetails}
      style={styles.card}
    >
      <View style={[styles.image, { backgroundColor: place.color }]}>
        <Ionicons name="image-outline" size={30} color={colors.placeholderIcon} />
      </View>
      <View style={styles.info}>
        <View style={styles.titleRow}>
          <Text style={styles.name} numberOfLines={2}>
            {place.name}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              saved
                ? `${t.removeFromSaved}: ${place.name}`
                : `${t.savePlace}: ${place.name}`
            }
            hitSlop={10}
            onPress={(e) => {
              e.stopPropagation();
              toggleFavorite(place.id).catch((error: unknown) => {
                Alert.alert(
                  t.favoritesTitle,
                  error instanceof Error ? error.message : t.apiActionFailed
                );
              });
            }}
            style={styles.heartButton}
          >
            <Ionicons
              name={saved ? 'heart' : 'heart-outline'}
              size={22}
              color={saved ? colors.yellow : colors.navy}
            />
          </Pressable>
        </View>
        <Text style={styles.meta}>
          {getPlaceTypeLabel(place.type, t)} · {place.area} · {place.distance}
        </Text>
        <View style={styles.ratingRow}>
          <Ionicons name="star" size={14} color={colors.yellow} />
          <Text style={styles.rating}>
            <Text style={styles.ratingBold}>{place.rating}</Text> ({place.reviews})
          </Text>
        </View>
        <Text style={styles.price}>{price}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  popularCard: {
    width: 260,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: colors.white,
  },
  popularImage: {
    height: 128,
    alignItems: 'center',
    justifyContent: 'center',
  },
  popularBody: {
    padding: 14,
  },
  popularName: {
    color: colors.navy,
    fontWeight: '800',
    fontSize: 16,
  },
  popularMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 6,
  },
  card: {
    flexDirection: 'row',
    minHeight: 138,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 24,
    marginBottom: 14,
    backgroundColor: colors.white,
  },
  image: {
    width: '32%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
    padding: 14,
    justifyContent: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
  },
  name: {
    flex: 1,
    color: colors.navy,
    fontWeight: '800',
    fontSize: 16,
    lineHeight: 21,
  },
  heartButton: {
    padding: 2,
  },
  meta: {
    color: colors.muted,
    fontSize: 13,
    marginTop: 4,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 8,
  },
  rating: {
    color: colors.muted,
    fontSize: 13,
  },
  ratingBold: {
    color: colors.navy,
    fontWeight: '800',
  },
  price: {
    color: colors.navy,
    fontWeight: '700',
    fontSize: 14,
    marginTop: 5,
  },
});
