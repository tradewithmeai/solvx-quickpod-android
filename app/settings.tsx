import { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  ScrollView,
  StyleSheet,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { useAuthStore } from '../src/stores/authStore';
import { usePodStore } from '../src/stores/podStore';
import { useChatStore } from '../src/stores/chatStore';
import { deletePod } from '../src/services/runpodApi';
import { maskApiKey } from '../src/utils/formatting';
import { colors, spacing, fontSize } from '../src/constants/theme';

export default function Settings() {
  const authStore = useAuthStore();
  const podStore = usePodStore();
  const clearMessages = useChatStore((s) => s.clearMessages);

  const [showKey, setShowKey] = useState(false);

  const handleTerminatePod = () => {
    if (!podStore.podId) return;
    Alert.alert(
      'Terminate Pod',
      'This will stop the running pod and stop billing.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Terminate',
          style: 'destructive',
          onPress: async () => {
            await deletePod(authStore.runpodApiKey, podStore.podId);
            podStore.clearPod();
            clearMessages();
          },
        },
      ],
    );
  };

  const handleClearData = () => {
    Alert.alert(
      'Clear All Data',
      'This will remove your API key, connection key, and all settings. You will need to go through onboarding again.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear Everything',
          style: 'destructive',
          onPress: () => {
            if (podStore.podId) {
              deletePod(authStore.runpodApiKey, podStore.podId);
            }
            authStore.clearAll();
            podStore.clearPod();
            clearMessages();
            router.replace('/onboarding/welcome');
          },
        },
      ],
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backBtn}>Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Settings</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* API Key */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>RunPod API Key</Text>
        <View style={styles.keyRow}>
          <Text style={styles.keyText}>
            {showKey
              ? authStore.runpodApiKey
              : maskApiKey(authStore.runpodApiKey)}
          </Text>
          <TouchableOpacity onPress={() => setShowKey(!showKey)}>
            <Text style={styles.toggleText}>{showKey ? 'Hide' : 'Show'}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Connection Key */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Connection Key</Text>
        <Text style={styles.keyText}>{maskApiKey(authStore.vllmApiKey)}</Text>
      </View>

      {/* Pod Status */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Pod Status</Text>
        {podStore.podId ? (
          <>
            <Text style={styles.value}>
              {podStore.gpuName} &middot; {podStore.status}
            </Text>
            <Text style={styles.valueDim}>ID: {podStore.podId}</Text>
            <TouchableOpacity
              style={styles.dangerBtn}
              onPress={handleTerminatePod}
            >
              <Text style={styles.dangerBtnText}>Terminate Pod</Text>
            </TouchableOpacity>
          </>
        ) : (
          <Text style={styles.valueDim}>No active pod</Text>
        )}
      </View>

      {/* Danger Zone */}
      <View style={[styles.section, styles.dangerSection]}>
        <Text style={styles.sectionTitle}>Danger Zone</Text>
        <TouchableOpacity style={styles.dangerBtn} onPress={handleClearData}>
          <Text style={styles.dangerBtnText}>Clear All Data</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.version}>SolvX QuickPod v1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    padding: spacing.lg,
    paddingTop: 50,
    paddingBottom: 60,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  backBtn: {
    color: colors.primary,
    fontSize: fontSize.md,
  },
  title: {
    fontSize: fontSize.xl,
    fontWeight: '700',
    color: colors.text,
  },
  section: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  dangerSection: {
    borderWidth: 1,
    borderColor: colors.error,
  },
  sectionTitle: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.textDim,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  keyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  keyText: {
    fontSize: fontSize.md,
    color: colors.text,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  toggleText: {
    color: colors.primary,
    fontSize: fontSize.sm,
  },
  value: {
    fontSize: fontSize.md,
    color: colors.text,
  },
  valueDim: {
    fontSize: fontSize.sm,
    color: colors.textDim,
  },
  dangerBtn: {
    backgroundColor: 'rgba(244, 67, 54, 0.15)',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  dangerBtnText: {
    color: colors.error,
    fontWeight: '600',
    fontSize: fontSize.md,
  },
  version: {
    textAlign: 'center',
    color: colors.textDim,
    fontSize: fontSize.sm,
    marginTop: spacing.lg,
  },
});
