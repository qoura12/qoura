import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PlaceCard } from '@/src/components/PlaceCard';
import { colors, layout } from '@/src/constants/theme';
import { City, PlaceCategory } from '@/src/data/places';
import { Language, languageCodes, useBookings } from '@/src/store/BookingContext';
import { getCategoryLabel, getCityLabel, translations } from '@/src/constants/i18n';
import { AppText as Text, AppTextInput as TextInput } from '@/src/components/AppText';

const cities: City[] = ['Hurghada', 'Sharm El-Sheikh'];
const languages: Language[] = ['English', 'العربية', 'Deutsch', 'Русский'];

const categoryStyles: {
  title: PlaceCategory;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  circleBg: string;
}[] = [
  { title: 'Restaurants', icon: 'restaurant', circleBg: colors.paleBlue },
  { title: 'Hotels', icon: 'bed', circleBg: colors.softYellow },
  { title: 'Activities', icon: 'water', circleBg: colors.softGreen },
];

export default function HomeScreen() {
  const {
    city,
    setCity,
    language,
    setLanguage,
    setPlacesFilter,
    setPlacesQuery,
    places: availablePlaces,
  } = useBookings();
  const t = translations[language];
  const textDirection = language === 'العربية' ? 'rtl' : 'ltr';
  const [searchText, setSearchText] = useState('');
  const [langModalOpen, setLangModalOpen] = useState(false);

  const popularPlaces = useMemo(() => {
    const inCity = availablePlaces.filter((p) => p.city === city);
    const marked = inCity.filter((p) => p.popular);
    return marked.length ? marked : inCity;
  }, [availablePlaces, city]);

  const handleSearchSubmit = () => {
    setPlacesFilter('All');
    setPlacesQuery(searchText.trim());
    router.navigate('/(tabs)/places');
  };

  return (
    <SafeAreaView style={[styles.safe, { direction: textDirection }]} edges={['top']}>
      <ScrollView
        nestedScrollEnabled
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.top}>
          <Image
            source={require('../../assets/images/logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />
          <View style={styles.welcome}>
            <Text style={styles.welcomeLabel}>{t.welcomeTo}</Text>
            <Text style={styles.brand}>{t.brand}</Text>
          </View>
          <Pressable style={styles.language} onPress={() => setLangModalOpen(true)}>
            <Text style={styles.languageText}>{languageCodes[language]}</Text>
            <Ionicons name="chevron-down" size={14} color={colors.navy} />
          </Pressable>
        </View>

        <Text style={styles.heading}>{t.homeHeading}</Text>

        <View style={styles.cityRow}>
          {cities.map((item) => {
            const active = city === item;
            return (
              <Pressable
                key={item}
                onPress={() => setCity(item)}
                style={[styles.pill, active && styles.pillActive]}
              >
                <Text style={active ? styles.pillActiveText : styles.pillText}>
                  {getCityLabel(item, t)}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.search}>
          <Ionicons name="search" size={20} color={colors.navy} style={styles.searchIcon} />
          <TextInput
            value={searchText}
            onChangeText={setSearchText}
            onSubmitEditing={handleSearchSubmit}
            returnKeyType="search"
            placeholder={t.searchHomePlaceholder}
            placeholderTextColor={colors.muted}
            style={[
              styles.searchInput,
              { textAlign: textDirection === 'rtl' ? 'right' : 'left' },
            ]}
          />
        </View>

        <View style={styles.categories}>
          {categoryStyles.map((cat) => (
            <Pressable
              key={cat.title}
              style={styles.category}
              onPress={() => {
                setPlacesFilter(cat.title);
                setPlacesQuery('');
                router.navigate('/(tabs)/places');
              }}
            >
              <View style={[styles.categoryIcon, { backgroundColor: cat.circleBg }]}>
                <Ionicons name={cat.icon} size={23} color={colors.navy} />
              </View>
              <Text style={styles.categoryTitle}>{getCategoryLabel(cat.title, t)}</Text>
              <Text style={styles.categorySub}>
                {cat.title === 'Restaurants'
                  ? t.catRestaurantsSub
                  : cat.title === 'Hotels'
                    ? t.catHotelsSub
                    : t.catActivitiesSub}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.sectionHeading}>
          <Text style={styles.sectionTitle}>
            {t.popularIn} {getCityLabel(city, t)}
          </Text>
          <Pressable
            onPress={() => {
              setPlacesFilter('All');
              setPlacesQuery('');
              router.navigate('/(tabs)/places');
            }}
          >
            <Text style={styles.seeAll}>{t.seeAll}</Text>
          </Pressable>
        </View>

        {popularPlaces.map((place) => (
          <PlaceCard key={place.id} place={place} />
        ))}

        <View style={{ height: layout.bottomSpace }} />
      </ScrollView>

      <Modal
        visible={langModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setLangModalOpen(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setLangModalOpen(false)}>
          <View style={[styles.modalCard, { direction: textDirection }]}>
            <Text style={styles.modalTitle}>{t.selectLanguage}</Text>
            {languages.map((item) => {
              const active = language === item;
              return (
                <Pressable
                  key={item}
                  style={[styles.modalRow, { direction: textDirection }]}
                  onPress={() => {
                    setLanguage(item);
                    setLangModalOpen(false);
                  }}
                >
                  <Text style={styles.modalRowText}>{item}</Text>
                  {active ? <Ionicons name="checkmark" size={20} color={colors.navy} /> : null}
                </Pressable>
              );
            })}
          </View>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white },
  content: { padding: layout.page, paddingTop: 12, backgroundColor: colors.white },
  top: { flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
  logo: { width: 58, height: 48 },
  welcome: { marginLeft: 10, flex: 1 },
  welcomeLabel: { fontSize: 14, color: colors.muted },
  brand: { fontSize: 20, fontWeight: '800', color: colors.navy, lineHeight: 24 },
  language: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 28,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  languageText: { color: colors.navy, fontWeight: '700', fontSize: 13 },
  heading: { color: colors.navy, fontSize: 29, lineHeight: 35, fontWeight: '800', marginBottom: 20 },
  cityRow: { flexDirection: 'row', gap: 10, marginBottom: 15 },
  pill: {
    flex: 1,
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  pillActive: { backgroundColor: colors.navy, borderColor: colors.navy },
  pillText: { color: colors.navy, fontSize: 14, fontWeight: '600' },
  pillActiveText: { color: colors.white, fontWeight: '700', fontSize: 14 },
  search: {
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    paddingHorizontal: 15,
    marginBottom: 22,
  },
  searchIcon: { marginRight: 10 },
  searchInput: { flex: 1, fontSize: 14, color: colors.text },
  categories: { flexDirection: 'row', gap: 10, marginBottom: 26 },
  category: {
    flex: 1,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 22,
    paddingVertical: 14,
    paddingHorizontal: 4,
  },
  categoryIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 9,
  },
  categoryTitle: { color: colors.navy, fontWeight: '700', fontSize: 13 },
  categorySub: { color: colors.muted, fontSize: 11, marginTop: 4 },
  sectionHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: { color: colors.navy, fontWeight: '800', fontSize: 19 },
  seeAll: { color: colors.navy, fontWeight: '700' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(16, 47, 112, 0.28)',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: colors.white,
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalTitle: { color: colors.navy, fontSize: 18, fontWeight: '800', marginBottom: 10 },
  modalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  modalRowText: { color: colors.navy, fontSize: 15, fontWeight: '600' },
});
