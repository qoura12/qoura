import { Link, Stack } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '@/src/constants/theme';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Not found' }} />
      <View style={styles.container}>
        <Text style={styles.title}>This page could not be found.</Text>
        <Link href="/" style={styles.link}>Return to home</Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  title: { color: colors.navy, fontSize: 19, fontWeight: '700', marginBottom: 12 },
  link: { color: colors.navy, textDecorationLine: 'underline' },
});
