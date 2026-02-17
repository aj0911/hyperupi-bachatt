import {
  ActivityIndicator,
  Alert,
  NativeEventEmitter,
  NativeModules,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import HyperSdkReact from 'hyper-sdk-react';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { MERCHANT_ID, CLIENT_ID } from '@/services/juspay';

/**
 * Management flow per Juspay UPI-in-app doc: process call with service "in.juspay.hyperapi"
 * and action "management" for account management, transaction history, queries, delink etc.
 */
export default function PaymentManagementScreen() {
  const colorScheme = useColorScheme();
  const router = useRouter();
  const routerRef = useRef(router);
  routerRef.current = router;

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const colors = Colors[colorScheme ?? 'light'];

  const startManagement = useCallback(async () => {
    setError(null);
    setIsLoading(true);

    try {
      const managementPayload = {
        requestId: uuidv4(),
        service: 'in.juspay.hyperapi',
        payload: {
          action: 'management',
          merchantId: MERCHANT_ID,
          clientId: CLIENT_ID,
        },
      };
      HyperSdkReact.process(JSON.stringify(managementPayload));
    } catch (err: unknown) {
      setIsLoading(false);
      const msg = err instanceof Error ? err.message : 'Something went wrong. Please try again.';
      setError(msg);
      Alert.alert('Error', msg);
    }
  }, []);

  useEffect(() => {
    const eventEmitter = new NativeEventEmitter(NativeModules.HyperSdkReact);
    const eventListener = eventEmitter.addListener('HyperEvent', (resp) => {
      const data = JSON.parse(resp);
      const event = data.event || '';
      if (event === 'process_result') {
        setIsLoading(false);
        const err = data.error || false;
        const innerPayload = data.payload || {};
        const status = innerPayload.status || '';

        if (!err && (status === 'charged' || status === 'authorized' || status === 'success')) {
          routerRef.current.push('/success');
          return;
        }
        if (!err) {
          routerRef.current.back();
          return;
        }
        routerRef.current.back();
      }
    });
    return () => eventListener.remove();
  }, []);

  return (
    <ThemedView style={styles.container}>
      <View style={styles.content}>
        <ThemedText type="title" style={styles.title}>
          Manage VPA & payment profile
        </ThemedText>
        <ThemedText style={styles.subtitle}>
          Add, update or remove your UPI VPA and payment methods.
        </ThemedText>

        {error ? (
          <ThemedText style={styles.errorText}>{error}</ThemedText>
        ) : null}

        <Pressable
          style={({ pressed }) => [
            styles.button,
            { backgroundColor: colors.tint },
            pressed && styles.buttonPressed,
            isLoading && styles.buttonDisabled,
          ]}
          onPress={startManagement}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <ThemedText style={styles.buttonText}>
              Manage VPA & payment profile
            </ThemedText>
          )}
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
  errorText: {
    color: '#c00',
    marginBottom: 12,
    fontSize: 14,
  },
  button: {
    marginTop: 16,
    height: 52,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonPressed: {
    opacity: 0.9,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});
