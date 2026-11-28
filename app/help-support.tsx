import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Alert, Linking, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText as Text } from '@/src/components/AppText';
import { colors, layout } from '@/src/constants/theme';
import { useAppTranslation } from '@/src/hooks/useAppTranslation';

const supportEmail = 'support@qoura.app';

export default function HelpSupportScreen() {
  const { t, textDirection } = useAppTranslation();

  const emailSupport = async () => {
    const url = `mailto:${supportEmail}`;
    if (await Linking.canOpenURL(url)) {
      await Linking.openURL(url);
      return;
    }

    Alert.alert(t.helpTitle, t.supportContactError);
  };

  return (
    <SafeAreaView style={[styles.safe, { direction: textDirection }]} edges={['top']}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.goBack}
            onPress={() => router.back()}
            style={styles.back}
          >
            <Ionicons
              name={textDirection === 'rtl' ? 'chevron-forward' : 'chevron-back'}
              size={22}
              color={colors.navy}
            />
          </Pressable>
          <Text style={styles.title}>{t.helpTitle}</Text>
        </View>

        <View style={styles.hero}>
          <View style={styles.iconWrap}>
            <Ionicons name="headset-outline" size={42} color={colors.navy} />
          </View>
          <Text style={styles.heading}>{t.contactSupport}</Text>
          <Text style={styles.description}>{t.helpBody}</Text>
        </View>

        <View style={styles.contactCard}>
          <View style={styles.emailIcon}>
            <Ionicons name="mail-outline" size={22} color={colors.navy} />
          </View>
          <View style={styles.emailInfo}>
            <Text style={styles.emailLabel}>{t.supportEmail}</Text>
            <Text style={styles.emailAddress}>{supportEmail}</Text>
          </View>
        </View>

        <Pressable style={styles.button} onPress={emailSupport}>
          <Ionicons name="paper-plane-outline" size={18} color={colors.white} />
          <Text style={styles.buttonText}>{t.contactSupport}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white },
  content: { flex: 1, padding: layout.page, paddingTop: 12 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 28 },
  back: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.paleBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { color: colors.navy, fontSize: 25, fontWeight: '800' },
  hero: { alignItems: 'center', paddingHorizontal: 8, marginTop: 22, marginBottom: 28 },
  iconWrap: {
    width: 88,
    height: 88,
    borderRadius: 30,
    backgroundColor: colors.paleBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 19,
  },
  heading: { color: colors.navy, fontSize: 21, fontWeight: '800', textAlign: 'center' },
  description: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 23,
    textAlign: 'center',
    marginTop: 9,
  },
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
  },
  emailIcon: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: colors.softYellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emailInfo: { flex: 1 },
  emailLabel: { color: colors.muted, fontSize: 13 },
  emailAddress: { color: colors.navy, fontSize: 15, fontWeight: '700', marginTop: 4 },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    backgroundColor: colors.navy,
    borderRadius: 23,
    paddingVertical: 15,
    marginTop: 18,
  },
  buttonText: { color: colors.white, fontSize: 16, fontWeight: '800' },
});
