import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function FailureScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.iconWrap, { backgroundColor: '#c00' + '20' }]}>
        <ThemedText style={[styles.icon, { color: '#c00' }]}>✕</ThemedText>
      </View>
      <ThemedText type="title" style={styles.title}>
        Payment failed
      </ThemedText>
      <ThemedText style={styles.message}>
        Your payment could not be completed. Please check your details and try again.
      </ThemedText>
      <Pressable
        style={({ pressed }) => [
          styles.button,
          { backgroundColor: colors.tint },
          pressed && styles.buttonPressed,
        ]}
        onPress={() => router.replace('/(tabs)')}
      >
        <ThemedText style={styles.buttonText}>Try again</ThemedText>
      </Pressable>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  iconWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  icon: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#c00',
  },
  title: {
    textAlign: 'center',
    marginBottom: 12,
  },
  message: {
    textAlign: 'center',
    marginBottom: 32,
    opacity: 0.85,
  },
  button: {
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
  },
  buttonPressed: {
    opacity: 0.9,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
