import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, layout } from '@/src/constants/theme';
import { Language, useBookings } from '@/src/store/BookingContext';

const languages: Language[] = ['English', 'العربية', 'Deutsch', 'Русский'];

export default function LoginScreen() {
  const { language, setLanguage, signIn, continueAsGuest } = useBookings();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const handleLogin = () => {
    if (!identifier.trim() || !password.trim()) {
      setNotice('Please enter your email/phone and password, or continue as guest.');
      return;
    }
    setNotice(null);
    signIn(identifier);
    router.replace('/(tabs)');
  };

  const handleGuest = () => {
    setNotice(null);
    continueAsGuest();
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          nestedScrollEnabled
          contentContainerStyle={styles.page}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.branding}>
            <Image
              source={require('../../assets/images/logo.png')}
              style={styles.logo}
              resizeMode="contain"
            />
            <Text style={styles.brand}>Qoura</Text>
            <Text style={styles.subtitle}>Your guide to Hurghada &amp; Sharm El-Sheikh</Text>
          </View>

          <Text style={styles.sectionLabel}>Language</Text>
          <View style={styles.languageGrid}>
            {languages.map((item) => {
              const active = language === item;
              return (
                <Pressable
                  key={item}
                  onPress={() => setLanguage(item)}
                  style={[styles.langPill, active && styles.langPillActive]}
                >
                  <Text style={[styles.langText, active && styles.langTextActive]}>{item}</Text>
                </Pressable>
              );
            })}
          </View>

          <TextInput
            value={identifier}
            onChangeText={(val) => {
              setIdentifier(val);
              if (notice) setNotice(null);
            }}
            placeholder="Email or phone"
            placeholderTextColor={colors.muted}
            autoCapitalize="none"
            style={styles.input}
          />

          <View style={styles.passwordWrap}>
            <TextInput
              value={password}
              onChangeText={(val) => {
                setPassword(val);
                if (notice) setNotice(null);
              }}
              placeholder="Password"
              placeholderTextColor={colors.muted}
              secureTextEntry={!showPassword}
              style={styles.passwordInput}
            />
            <Pressable
              hitSlop={10}
              onPress={() => setShowPassword((prev) => !prev)}
              style={styles.eyeButton}
            >
              <Ionicons
                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                size={20}
                color={colors.muted}
              />
            </Pressable>
          </View>

          <Pressable
            onPress={() =>
              setNotice('Password reset instructions can be sent once backend auth is connected.')
            }
            style={styles.forgotWrap}
          >
            <Text style={styles.forgot}>Forgot password?</Text>
          </Pressable>

          {notice ? <Text style={styles.notice}>{notice}</Text> : null}

          <Pressable style={styles.login} onPress={handleLogin}>
            <Text style={styles.loginText}>Log in</Text>
          </Pressable>

          <Pressable style={styles.guest} onPress={handleGuest}>
            <Text style={styles.guestText}>Continue as guest</Text>
          </Pressable>

          <Pressable onPress={handleGuest} style={styles.createWrap}>
            <Text style={styles.create}>
              New to Qoura? <Text style={styles.createBold}>Create account</Text>
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white },
  flex: { flex: 1 },
  page: {
    flexGrow: 1,
    backgroundColor: colors.white,
    paddingHorizontal: layout.page,
    paddingVertical: 24,
    justifyContent: 'center',
  },
  branding: { alignItems: 'center', marginBottom: 24 },
  logo: { width: 150, height: 112 },
  brand: { color: colors.navy, fontSize: 34, fontWeight: '800', marginTop: 2 },
  subtitle: { color: colors.muted, fontSize: 15, textAlign: 'center', marginTop: 6 },
  sectionLabel: { color: colors.navy, fontWeight: '700', fontSize: 15, marginBottom: 10 },
  languageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  langPill: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 24,
    paddingVertical: 10,
    paddingHorizontal: 18,
    backgroundColor: colors.white,
  },
  langPillActive: {
    backgroundColor: colors.navy,
    borderColor: colors.navy,
  },
  langText: { color: colors.navy, fontWeight: '600', fontSize: 14 },
  langTextActive: { color: colors.white, fontWeight: '700' },
  input: {
    height: 54,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    paddingHorizontal: 15,
    color: colors.text,
    fontSize: 16,
    marginBottom: 12,
  },
  passwordWrap: {
    height: 54,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    paddingLeft: 15,
    paddingRight: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  passwordInput: {
    flex: 1,
    color: colors.text,
    fontSize: 16,
    height: '100%',
  },
  eyeButton: { padding: 6 },
  forgotWrap: { alignSelf: 'flex-end', marginTop: 10, marginBottom: 6 },
  forgot: { color: colors.navy, fontWeight: '700', fontSize: 14 },
  notice: {
    color: colors.danger,
    backgroundColor: colors.red,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
    fontSize: 13,
    marginTop: 8,
  },
  login: {
    backgroundColor: colors.navy,
    borderRadius: 20,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 16,
  },
  loginText: { color: colors.white, fontWeight: '800', fontSize: 17 },
  guest: {
    borderWidth: 1,
    borderColor: colors.navy,
    borderRadius: 20,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 12,
  },
  guestText: { color: colors.navy, fontWeight: '800', fontSize: 17 },
  createWrap: { marginTop: 26, alignItems: 'center' },
  create: { color: colors.muted, textAlign: 'center', fontSize: 14 },
  createBold: { color: colors.navy, fontWeight: '800' },
});
