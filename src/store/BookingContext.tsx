import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, PropsWithChildren, useCallback, useContext, useEffect, useState } from 'react';
import { City, Place, PlaceCategory, places as localPlaces } from '@/src/data/places';
import { apiRequest } from '@/src/services/api';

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

type AuthResponse = { token: string; user: UserProfile };

type UserProfile = {
  name: string;
  email: string;
  initials: string;
  isGuest: boolean;
};

type AppContextValue = {
  city: City;
  setCity: (city: City) => void;
  placesFilter: PlaceCategory | 'All';
  setPlacesFilter: (filter: PlaceCategory | 'All') => void;
  placesQuery: string;
  setPlacesQuery: (query: string) => void;
  language: Language;
  setLanguage: (language: Language) => void;
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  notificationsEnabled: boolean;
  toggleNotifications: () => void;
  favoriteIds: string[];
  toggleFavorite: (id: string) => Promise<void>;
  isFavorite: (id: string) => boolean;
  bookings: Booking[];
  places: Place[];
  apiError: string | null;
  addBooking: (
    booking: Omit<Booking, 'reference' | 'status' | 'bucket'> & { name: string; phone: string }
  ) => Promise<Booking>;
  cancelBooking: (reference: string) => Promise<void>;
  user: UserProfile;
  updateProfile: (name: string, email: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  continueAsGuest: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function BookingProvider({ children }: PropsWithChildren) {
  const [city, setCity] = useState<City>('Hurghada');
  const [placesFilter, setPlacesFilter] = useState<PlaceCategory | 'All'>('All');
  const [placesQuery, setPlacesQuery] = useState<string>('');
  const [language, setLanguage] = useState<Language>('English');
  const [currency, setCurrency] = useState<Currency>('EGP');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [places, setPlaces] = useState<Place[]>(localPlaces);
  const [apiError, setApiError] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile>({
    name: 'Guest Explorer',
    email: 'Exploring as guest',
    initials: 'GE',
    isGuest: true,
  });

  const [bookings, setBookings] = useState<Booking[]>([]);

  const loadAccountData = useCallback(async (sessionToken: string) => {
    const [account, remoteBookings, remoteFavorites] = await Promise.all([
      apiRequest<UserProfile>('/api/me', { token: sessionToken }),
      apiRequest<Booking[]>('/api/bookings', { token: sessionToken }),
      apiRequest<string[]>('/api/favorites', { token: sessionToken }),
    ]);
    setUser(account);
    setBookings(remoteBookings);
    setFavoriteIds(remoteFavorites);
  }, []);

  useEffect(() => {
    let active = true;
    const bootstrap = async () => {
      const storedToken = await AsyncStorage.getItem('qoura.authToken');
      if (!active) return;
      if (storedToken) {
        setToken(storedToken);
        try {
          await loadAccountData(storedToken);
        } catch (error) {
          if (!active) return;
          setApiError(error instanceof Error ? error.message : 'Could not load your account.');
        }
      }
      try {
        const remotePlaces = await apiRequest<Place[]>('/api/places');
        if (active) setPlaces(remotePlaces);
      } catch (error) {
        if (active) {
          setApiError(error instanceof Error ? error.message : 'Could not load places.');
        }
      }
    };

    bootstrap().catch((error: unknown) => {
      if (active) setApiError(error instanceof Error ? error.message : 'Could not initialize Qoura.');
    });
    return () => {
      active = false;
    };
  }, [loadAccountData]);

  const saveSession = async ({ token: sessionToken, user: account }: AuthResponse) => {
    await AsyncStorage.setItem('qoura.authToken', sessionToken);
    setToken(sessionToken);
    setUser(account);
    setApiError(null);
    await loadAccountData(sessionToken);
  };

  const toggleFavorite = async (id: string) => {
    if (!token) throw new Error('Start a guest session or sign in before saving places.');
    const isSaved = favoriteIds.includes(id);
    await apiRequest(`/api/favorites/${encodeURIComponent(id)}`, {
      method: isSaved ? 'DELETE' : 'PUT',
      token,
    });
    setFavoriteIds((current) =>
      isSaved ? current.filter((item) => item !== id) : [...current, id]
    );
  };

  const isFavorite = (id: string) => favoriteIds.includes(id);

  const addBooking = async (
    details: Omit<Booking, 'reference' | 'status' | 'bucket'> & { name: string; phone: string }
  ) => {
    if (!token) throw new Error('Start a guest session or sign in before booking.');
    const booking = await apiRequest<Booking>('/api/bookings', {
      method: 'POST',
      token,
      body: {
        placeId: details.placeId,
        date: details.date,
        time: details.time,
        people: details.people,
        name: details.name,
        phone: details.phone,
      },
    });
    setBookings((current) => [booking, ...current]);
    return booking;
  };

  const cancelBooking = async (reference: string) => {
    if (!token) throw new Error('Sign in to manage bookings.');
    await apiRequest(`/api/bookings/${encodeURIComponent(reference)}/cancel`, {
      method: 'PATCH',
      token,
    });
    setBookings((current) =>
      current.map((item) =>
        item.reference === reference
          ? { ...item, status: 'Cancelled', bucket: 'past' }
          : item
      )
    );
  };

  const toggleNotifications = () => setNotificationsEnabled((prev) => !prev);

  const updateProfile = async (name: string, email: string) => {
    if (!token) throw new Error('Sign in to update your profile.');
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    if (!trimmedName || !trimmedEmail) return;
    const account = await apiRequest<UserProfile>('/api/me', {
      method: 'PATCH',
      token,
      body: { name: trimmedName, email: trimmedEmail },
    });
    setUser(account);
  };

  const signIn = async (email: string, password: string) => {
    await saveSession(await apiRequest<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: { email, password },
    }));
  };

  const register = async (name: string, email: string, password: string) => {
    await saveSession(await apiRequest<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: { name, email, password },
    }));
  };

  const continueAsGuest = async () => {
    await saveSession(await apiRequest<AuthResponse>('/api/auth/guest', {
      method: 'POST',
    }));
  };

  const signOut = async () => {
    await AsyncStorage.removeItem('qoura.authToken');
    setToken(null);
    setUser({
      name: 'Guest Explorer',
      email: 'Exploring as guest',
      initials: 'GE',
      isGuest: true,
    });
    setBookings([]);
    setFavoriteIds([]);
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
        places,
        apiError,
        addBooking,
        cancelBooking,
        user,
        updateProfile,
        signIn,
        continueAsGuest,
        register,
        signOut,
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
