import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import {
  listMandates,
  mandateCommand,
  CUSTOMER_ID,
  type MandateItem,
} from '@/services/juspay';

export default function MandatesScreen() {
  const colorScheme = useColorScheme();
  const router = useRouter();
  const colors = Colors[colorScheme ?? 'light'];

  const [mandates, setMandates] = useState<MandateItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchMandates = useCallback(async () => {
    try {
      setError(null);
      const res = await listMandates(CUSTOMER_ID);
      setMandates(res.list ?? []);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Failed to load mandates.';
      setError(msg);
      setMandates([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchMandates();
  }, [fetchMandates]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchMandates();
  }, [fetchMandates]);

  const runCommand = useCallback(
    async (mandateId: string, command: string, formParams?: Record<string, string>) => {
      setActionLoading(mandateId);
      try {
        await mandateCommand(mandateId, CUSTOMER_ID, command, formParams);
        await fetchMandates();
      } catch (err: unknown) {
        const msg =
          err instanceof Error ? err.message : `Failed to ${command}.`;
        Alert.alert('Error', msg);
      } finally {
        setActionLoading(null);
      }
    },
    [fetchMandates]
  );

  const handleCheckStatus = useCallback(
    (mandateId: string) => runCommand(mandateId, 'check_status'),
    [runCommand]
  );

  const handlePause = useCallback(
    (mandateId: string) => {
      const now = Date.now();
      const start = Math.floor(now / 1000);
      const end = Math.floor((now + 24 * 60 * 60 * 1000) / 1000);
      runCommand(mandateId, 'pause', {
        pause_start_date: String(start * 1000),
        pause_end_date: String(end * 1000),
      });
    },
    [runCommand]
  );

  const handleRevoke = useCallback(
    (mandateId: string) => {
      Alert.alert(
        'Revoke mandate',
        'Are you sure you want to revoke this mandate?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Revoke', style: 'destructive', onPress: () => runCommand(mandateId, 'revoke') },
        ]
      );
    },
    [runCommand]
  );

  if (loading) {
    return (
      <ThemedView style={styles.center}>
        <ActivityIndicator size="large" color={colors.tint} />
        <ThemedText style={styles.loadingText}>Loading mandates…</ThemedText>
      </ThemedView>
    );
  }

  if (error) {
    return (
      <ThemedView style={styles.center}>
        <ThemedText style={styles.errorText}>{error}</ThemedText>
        <Pressable
          style={[styles.retryButton, { backgroundColor: colors.tint }]}
          onPress={() => { setLoading(true); fetchMandates(); }}
        >
          <ThemedText style={styles.retryButtonText}>Retry</ThemedText>
        </Pressable>
      </ThemedView>
    );
  }

  if (mandates.length === 0) {
    return (
      <ThemedView style={styles.center}>
        <ThemedText style={styles.emptyText}>No mandates found.</ThemedText>
        <ThemedText style={styles.emptySubtext}>
          Create a mandate from the home screen first.
        </ThemedText>
      </ThemedView>
    );
  }

  const renderItem = ({ item }: { item: MandateItem }) => {
    const busy = actionLoading === item.mandate_id;
    return (
      <View style={[styles.card, { borderColor: colors.icon }]}>
        <View style={styles.cardHeader}>
          <ThemedText style={styles.mandateId} numberOfLines={1}>
            {item.mandate_id}
          </ThemedText>
          <View style={[styles.statusBadge, { backgroundColor: colors.tint + '30' }]}>
            <ThemedText style={[styles.statusText, { color: colors.tint }]}>
              {item.status}
            </ThemedText>
          </View>
        </View>
        <ThemedText style={styles.maxAmount}>
          Max amount: ₹{item.max_amount}
          {item.order_id ? ` · Order: ${item.order_id}` : ''}
        </ThemedText>
        <View style={styles.actions}>
          <Pressable
            style={[styles.actionBtn, { backgroundColor: colors.tint }]}
            onPress={() => handleCheckStatus(item.mandate_id)}
            disabled={busy}
          >
            <ThemedText style={styles.actionBtnText}>
              {busy ? '…' : 'Status'}
            </ThemedText>
          </Pressable>
          {item.status === 'ACTIVE' && (
            <Pressable
              style={[styles.actionBtn, { backgroundColor: colors.tint }]}
              onPress={() => handlePause(item.mandate_id)}
              disabled={busy}
            >
              <ThemedText style={styles.actionBtnText}>Pause</ThemedText>
            </Pressable>
          )}
          {(item.status === 'ACTIVE' || item.status === 'PAUSED') && (
            <Pressable
              style={[styles.actionBtn, styles.revokeBtn]}
              onPress={() => handleRevoke(item.mandate_id)}
              disabled={busy}
            >
              <ThemedText style={styles.revokeBtnText}>Revoke</ThemedText>
            </Pressable>
          )}
        </View>
      </View>
    );
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title" style={styles.title}>
        Manage mandates
      </ThemedText>
      <ThemedText style={styles.subtitle}>
        Pull to refresh. Use Status, Pause or Revoke per mandate.
      </ThemedText>
      <FlatList
        data={mandates}
        keyExtractor={(item) => item.mandate_id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.tint} />
        }
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  title: {
    marginBottom: 8,
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  subtitle: {
    marginBottom: 16,
    opacity: 0.8,
    paddingHorizontal: 24,
  },
  listContent: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  loadingText: {
    marginTop: 12,
    opacity: 0.8,
  },
  errorText: {
    color: '#c00',
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  emptyText: {
    marginBottom: 8,
  },
  emptySubtext: {
    opacity: 0.8,
  },
  card: {
    borderWidth: 2,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  mandateId: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
    marginRight: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  maxAmount: {
    fontSize: 14,
    opacity: 0.9,
    marginBottom: 12,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  actionBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  actionBtnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  revokeBtn: {
    backgroundColor: '#c00',
  },
  revokeBtnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});
