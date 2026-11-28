import {
  Text as NativeText,
  TextInput as NativeTextInput,
  StyleSheet,
  TextProps,
  TextStyle,
  TextInputProps,
} from 'react-native';
import { useBookings } from '@/src/store/BookingContext';

function getArabicFont(fontWeight?: TextStyle['fontWeight']): string {
  switch (fontWeight) {
    case '100':
    case '200':
    case '300':
      return 'Cairo_300Light';
    case '500':
      return 'Cairo_500Medium';
    case '600':
      return 'Cairo_600SemiBold';
    case '700':
    case 'bold':
      return 'Cairo_700Bold';
    case '800':
      return 'Cairo_800ExtraBold';
    case '900':
      return 'Cairo_900Black';
    default:
      return 'Cairo_400Regular';
  }
}

export function AppText({ style, ...props }: TextProps) {
  const { language } = useBookings();

  if (language !== 'العربية') {
    return <NativeText {...props} style={style} />;
  }

  const flattenedStyle = StyleSheet.flatten(style);
  return (
    <NativeText
      {...props}
      style={[style, { fontFamily: getArabicFont(flattenedStyle?.fontWeight) }]}
    />
  );
}

export function AppTextInput({ style, ...props }: TextInputProps) {
  const { language } = useBookings();

  if (language !== 'العربية') {
    return <NativeTextInput {...props} style={style} />;
  }

  const flattenedStyle = StyleSheet.flatten(style);
  return (
    <NativeTextInput
      {...props}
      style={[style, { fontFamily: getArabicFont(flattenedStyle?.fontWeight) }]}
    />
  );
}
