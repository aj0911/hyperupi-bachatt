import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  NativeEventEmitter,
  NativeModules,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { isAxiosError } from 'axios';
import HyperSdkReact from 'hyper-sdk-react';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import {
  createSession,
  CUSTOMER_ID,
  CLIENT_ID,
  type MandateSessionBody,
} from '@/services/juspay';

export default function CreateMandateScreen() {
  const colorScheme = useColorScheme();
  const router = useRouter();
  const routerRef = useRef(router);
  routerRef.current = router;

  const [amount, setAmount] = useState('2.00');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const colors = Colors[colorScheme ?? 'light'];

  const startPayment = useCallback(async () => {
    const trimmed = amount.trim();
    if (!trimmed) {
      setError('Please enter an amount');
      return;
    }
    const num = parseFloat(trimmed);
    if (isNaN(num) || num <= 0) {
      setError('Please enter a valid amount');
      return;
    }
    if (num < 1) {
      setError('Minimum amount is ₹1');
      return;
    }
    setError(null);
    setIsLoading(true);

    const orderId = `ord_${Date.now()}`;
    const amountStr = num.toFixed(2);

    const body: MandateSessionBody = {
      amount: amountStr,
      order_id: orderId,
      customer_id: CUSTOMER_ID,
      customer_phone: '9818782314',
      customer_email: 'test@mail.com',
      payment_page_client_id: CLIENT_ID,
      return_url: 'https://shop.merchant.com',
      action: 'paymentPage',
      'options.create_mandate': 'REQUIRED',
      'mandate.max_amount': '1000.00',
    };

    try {
      const data = await createSession(body);
      HyperSdkReact.process(JSON.stringify(data.sdk_payload));
    } catch (err: unknown) {
      setIsLoading(false);
      const msg =
        isAxiosError(err) && err.response?.data?.user_message
          ? (err.response.data as { user_message?: string }).user_message
          : 'Something went wrong. Please try again.';
      setError(msg ?? 'Something went wrong. Please try again.');
      Alert.alert('Mandate Error', msg ?? 'Something went wrong.');
    }
  }, [amount]);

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

        if (!err && status === 'charged') {
          routerRef.current.push('/success');
          return;
        }
        routerRef.current.push('/failure');
      }
    });
    return () => eventListener.remove();
  }, []);

  return (
    <ThemedView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboard}
      >
        <View style={styles.content}>
          <ThemedText type="title" style={styles.title}>
            Create mandate
          </ThemedText>
          <ThemedText style={styles.subtitle}>
            Enter amount (e.g. 2.00) and tap Pay to register a UPI mandate.
          </ThemedText>

          <View style={[styles.inputWrap, { borderColor: colors.icon }]}>
            <ThemedText style={styles.currency}>₹</ThemedText>
            <TextInput
              style={[styles.input, { color: colors.text }]}
              placeholder="0.00"
              placeholderTextColor={colors.icon}
              value={amount}
              onChangeText={(t) => {
                setAmount(t);
                setError(null);
              }}
              keyboardType="decimal-pad"
              editable={!isLoading}
              maxLength={12}
            />
          </View>

          {error ? (
            <ThemedText style={styles.errorText}>{error}</ThemedText>
          ) : null}

          <Pressable
            style={({ pressed }) => [
              styles.payButton,
              { backgroundColor: colors.tint },
              pressed && styles.payButtonPressed,
              isLoading && styles.payButtonDisabled,
            ]}
            onPress={startPayment}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <ThemedText style={styles.payButtonText}>Create mandate</ThemedText>
            )}
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboard: {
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
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 8,
    minHeight: 56,
  },
  currency: {
    fontSize: 24,
    fontWeight: '600',
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 24,
    fontWeight: '600',
    paddingVertical: 14,
  },
  errorText: {
    color: '#c00',
    marginBottom: 12,
    fontSize: 14,
  },
  payButton: {
    marginTop: 16,
    height: 52,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  payButtonPressed: {
    opacity: 0.9,
  },
  payButtonDisabled: {
    opacity: 0.7,
  },
  payButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});
