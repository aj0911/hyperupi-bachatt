import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter, type Href } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const router = useRouter();
  const colors = Colors[colorScheme ?? 'light'];

  return (
    <ThemedView style={styles.container}>
      <View style={styles.content}>
        <ThemedText type="title" style={styles.title}>
          Juspay flows
        </ThemedText>
        <ThemedText style={styles.subtitle}>
          Choose a flow to continue.
        </ThemedText>

        <Pressable
          style={({ pressed }) => [
            styles.card,
            { borderColor: colors.icon, backgroundColor: colors.background },
            pressed && styles.cardPressed,
          ]}
          onPress={() => router.push('/lumpsum' as Href)}
        >
          <ThemedText style={[styles.cardTitle, { color: colors.tint }]}>
            Lumpsum payment
          </ThemedText>
          <ThemedText style={styles.cardSubtitle}>
            One-time UPI payment
          </ThemedText>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.card,
            { borderColor: colors.icon, backgroundColor: colors.background },
            pressed && styles.cardPressed,
          ]}
          onPress={() => router.push('/create-mandate' as Href)}
        >
          <ThemedText style={[styles.cardTitle, { color: colors.tint }]}>
            Create mandate
          </ThemedText>
          <ThemedText style={styles.cardSubtitle}>
            Register a UPI mandate for recurring payments
          </ThemedText>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.card,
            { borderColor: colors.icon, backgroundColor: colors.background },
            pressed && styles.cardPressed,
          ]}
          onPress={() => router.push('/mandates' as Href)}
        >
          <ThemedText style={[styles.cardTitle, { color: colors.tint }]}>
            Manage mandates
          </ThemedText>
          <ThemedText style={styles.cardSubtitle}>
            View, check status, pause or revoke mandates
          </ThemedText>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.card,
            { borderColor: colors.icon, backgroundColor: colors.background },
            pressed && styles.cardPressed,
          ]}
          onPress={() => router.push('/payment-management' as Href)}
        >
          <ThemedText style={[styles.cardTitle, { color: colors.tint }]}>
            Manage VPA & payment profile
          </ThemedText>
          <ThemedText style={styles.cardSubtitle}>
            Add, update or remove UPI VPA and payment methods
          </ThemedText>
        </Pressable>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 48,
  },
  title: {
    marginBottom: 8,
  },
  subtitle: {
    marginBottom: 32,
    opacity: 0.8,
  },
  card: {
    borderWidth: 2,
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
  },
  cardPressed: {
    opacity: 0.9,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 14,
    opacity: 0.85,
  },
});
