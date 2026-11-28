import { createContext, PropsWithChildren, useContext, useState } from 'react';
import { City } from '@/src/data/places';

export type BookingStatus = 'Pending' | 'Confirmed' | 'Declined' | 'Cancelled';
export type Language = 'English' | 'العربية' | 'Deutsch' | 'Русский';
export type Currency = 'EGP' | 'USD' | 'EUR';

export const languageCodes: Record<Language, string> = {
  English: 'EN',
  العربية: 'AR',
  Deutsch: 'DE',
  Русский: 'RU',
};

export type Booking = {
  reference: string;
  placeId: string;
  placeName: string;
  date: string;
  time: string;
  people: number;
  status: BookingStatus;
  bucket: 'upcoming' | 'past';
};

type UserProfile = {
  name: string;
  email: string;
  initials: string;
  isGuest: boolean;
};

type AppContextValue = {
  city: City;
  setCity: (city: City) => void;
  placesFilter: string;
  setPlacesFilter: (filter: string) => void;
  placesQuery: string;
  setPlacesQuery: (query: string) => void;
  language: Language;
  setLanguage: (language: Language) => void;
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  notificationsEnabled: boolean;
  toggleNotifications: () => void;
  favoriteIds: string[];
  toggleFavorite: (id: string) => void;
  isFavorite: (id: string) => boolean;
  bookings: Booking[];
  addBooking: (booking: Omit<Booking, 'reference' | 'status' | 'bucket'>) => Booking;
  cancelBooking: (reference: string) => void;
  user: UserProfile;
  signIn: (identifier: string) => void;
  continueAsGuest: () => void;
};

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function BookingProvider({ children }: PropsWithChildren) {
  const [city, setCity] = useState<City>('Hurghada');
  const [placesFilter, setPlacesFilter] = useState<string>('All');
  const [placesQuery, setPlacesQuery] = useState<string>('');
  const [language, setLanguage] = useState<Language>('English');
  const [currency, setCurrency] = useState<Currency>('EGP');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([
    'blue-lagoon',
    'red-sea-snorkel',
    'red-sea-hotel',
  ]);
  const [user, setUser] = useState<UserProfile>({
    name: 'Anna Keller',
    email: 'anna.keller@mail.com',
    initials: 'AK',
    isGuest: false,
  });

  const [bookings, setBookings] = useState<Booking[]>([
    {
      reference: 'QR-48213',
      placeId: 'blue-lagoon',
      placeName: 'Blue Lagoon Fish House',
      date: 'Sat, 5 Dec 2026',
      time: '19:30',
      people: 4,
      status: 'Pending',
      bucket: 'upcoming',
    },
    {
      reference: 'QR-37650',
      placeId: 'red-sea-snorkel',
      placeName: 'Red Sea Snorkel Trip',
      date: 'Mon, 7 Dec 2026',
      time: '08:30',
      people: 2,
      status: 'Confirmed',
      bucket: 'upcoming',
    },
    {
      reference: 'QR-91328',
      placeId: 'desert-quad',
      placeName: 'Desert Quad Safari',
      date: 'Tue, 8 Dec 2026',
      time: '15:00',
      people: 3,
      status: 'Declined',
      bucket: 'upcoming',
    },
    {
      reference: 'QR-20419',
      placeId: 'al-sakia',
      placeName: 'Al Sakia Egyptian Kitchen',
      date: 'Fri, 14 Nov 2026',
      time: '20:00',
      people: 2,
      status: 'Confirmed',
      bucket: 'past',
    },
  ]);

  const toggleFavorite = (id: string) => {
    setFavoriteIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const isFavorite = (id: string) => favoriteIds.includes(id);

  const addBooking = (details: Omit<Booking, 'reference' | 'status' | 'bucket'>) => {
    const booking: Booking = {
      ...details,
      reference: `QR-${Math.floor(10000 + Math.random() * 89999)}`,
      status: 'Pending',
      bucket: 'upcoming',
    };
    setBookings((current) => [booking, ...current]);
    return booking;
  };

  const cancelBooking = (reference: string) => {
    setBookings((current) =>
      current.map((item) =>
        item.reference === reference
          ? { ...item, status: 'Cancelled', bucket: 'past' }
          : item
      )
    );
  };

  const toggleNotifications = () => setNotificationsEnabled((prev) => !prev);

  const signIn = (identifier: string) => {
    const trimmed = identifier.trim();
    if (!trimmed) return;
    setUser({
      name: trimmed.includes('@') ? trimmed.split('@')[0] : 'Anna Keller',
      email: trimmed.includes('@') ? trimmed : 'anna.keller@mail.com',
      initials: trimmed.slice(0, 2).toUpperCase(),
      isGuest: false,
    });
  };

  const continueAsGuest = () => {
    setUser({
      name: 'Guest Explorer',
      email: 'Exploring as guest',
      initials: 'GE',
      isGuest: true,
    });
  };

  return (
    <AppContext.Provider
      value={{
        city,
        setCity,
        placesFilter,
        setPlacesFilter,
        placesQuery,
        setPlacesQuery,
        language,
        setLanguage,
        currency,
        setCurrency,
        notificationsEnabled,
        toggleNotifications,
        favoriteIds,
        toggleFavorite,
        isFavorite,
        bookings,
        addBooking,
        cancelBooking,
        user,
        signIn,
        continueAsGuest,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useBookings() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useBookings must be used within BookingProvider');
  return context;
}
