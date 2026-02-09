import React, { useState } from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { IconSymbol } from './ui/icon-symbol';
import { FitSchoolColors } from '@/constants/colors';
import { syncService } from '@/services/sync.service';

interface SyncButtonProps {
  onSyncComplete?: () => void;
}

export function SyncButton({ onSyncComplete }: SyncButtonProps) {
  const [syncing, setSyncing] = useState(false);

  const handleSync = async () => {
    setSyncing(true);
    try {
      const result = await syncService.fullSync();
      
      if (result.success) {
        Alert.alert('Sync Success', result.message);
        onSyncComplete?.();
      } else {
        Alert.alert('Sync Failed', result.message);
      }
    } catch (error: any) {
      Alert.alert('Sync Error', error.message || 'Failed to sync with server');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <TouchableOpacity
      style={styles.syncButton}
      onPress={handleSync}
      disabled={syncing}
    >
      {syncing ? (
        <ActivityIndicator color="#FFF" size="small" />
      ) : (
        <>
          <IconSymbol name="arrow.triangle.2.circlepath" size={18} color="#FFF" />
          <Text style={styles.syncText}>Sync</Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  syncButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: FitSchoolColors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
    minWidth: 80,
    justifyContent: 'center',
  },
  syncText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
