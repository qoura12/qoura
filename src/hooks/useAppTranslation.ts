import { translations } from '@/src/constants/i18n';
import { useBookings } from '@/src/store/BookingContext';

export function useAppTranslation() {
  const { language } = useBookings();

  return {
    language,
    t: translations[language],
    isRTL: language === 'العربية',
    textDirection: language === 'العربية' ? 'rtl' as const : 'ltr' as const,
  };
}
