import 'react-native-get-random-values';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import HyperSdkReact from 'hyper-sdk-react';
import { useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  useEffect(() => {
    HyperSdkReact.createHyperServices();
    const initiate_payload = {
      requestId: uuidv4(),
      service: 'in.juspay.hyperpay',
      payload: {
        action: 'initiate',
        merchantId: 'bachatt',
        clientId: 'bachatt',
        XRoutingId: 'cus_1',
        environment: 'sandbox',
        shouldCreateCustomer: true,
        logLevel: 1,
        issuingPsp: 'YES_BIZ',
      },
    };
    const res = HyperSdkReact.initiate(JSON.stringify(initiate_payload));
    console.log(res);
  }, []);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="lumpsum" options={{ title: 'Lumpsum payment', headerShown: true }} />
        <Stack.Screen name="create-mandate" options={{ title: 'Create mandate', headerShown: true }} />
        <Stack.Screen name="mandates" options={{ title: 'Manage mandates', headerShown: true }} />
        <Stack.Screen name="payment-management" options={{ title: 'Manage VPA & payment profile', headerShown: true }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
        <Stack.Screen name="success" options={{ title: 'Success', headerShown: true }} />
        <Stack.Screen name="failure" options={{ title: 'Failed', headerShown: true }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
