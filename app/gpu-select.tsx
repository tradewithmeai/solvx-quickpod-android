import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from 'react-native';
import { router } from 'expo-router';
import { useGpuList } from '../src/hooks/useGpuList';
import { GpuCard, CheapestCard } from '../src/components/GpuCard';
import { usePodStore } from '../src/stores/podStore';
import { DEFAULT_MIN_VRAM_GB } from '../src/constants/model';
import { formatPrice, formatVram } from '../src/utils/formatting';
import { colors, spacing, fontSize } from '../src/constants/theme';
import type { GpuOption } from '../src/services/runpodGraphql';

export default function GpuSelect() {
  const { gpus, loading, error, fetchGpus } = useGpuList();
  const setPod = usePodStore((s) => s.setPod);

  const [vramInput, setVramInput] = useState(String(DEFAULT_MIN_VRAM_GB));

  useEffect(() => {
    fetchGpus(DEFAULT_MIN_VRAM_GB);
  }, []);

  const handleVramSubmit = () => {
    const vram = parseInt(vramInput, 10);
    if (isNaN(vram) || vram < 1) return;
    fetchGpus(vram);
  };

  const confirmAndLaunch = useCallback(
    (gpu: GpuOption) => {
      Alert.alert(
        'Launch Pod',
        `${gpu.displayName}\n${formatVram(gpu.vramGb)} \u2022 ${formatPrice(gpu.priceHr)}\n\nProceed?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Launch',
            onPress: () => {
              setPod({
                podId: '', // Will be set after creation
                gpuName: gpu.displayName,
                gpuCost: gpu.priceHr,
                gpuType: gpu.id,
                secure: gpu.secure,
              });
              router.push('/pod-launch');
            },
          },
        ],
      );
    },
    [setPod],
  );

  const handleCheapest = useCallback(() => {
    if (gpus.length === 0) return;
    confirmAndLaunch(gpus[0]); // Already sorted by price
  }, [gpus, confirmAndLaunch]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Select GPU</Text>
        <TouchableOpacity onPress={() => router.push('/settings')}>
          <Text style={styles.settingsBtn}>Settings</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.vramRow}>
        <Text style={styles.vramLabel}>Min VRAM (GB)</Text>
        <TextInput
          style={styles.vramInput}
          value={vramInput}
          onChangeText={setVramInput}
          keyboardType="number-pad"
          returnKeyType="search"
          onSubmitEditing={handleVramSubmit}
        />
        <TouchableOpacity style={styles.filterBtn} onPress={handleVramSubmit}>
          <Text style={styles.filterBtnText}>Filter</Text>
        </TouchableOpacity>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Fetching GPUs...</Text>
        </View>
      ) : (
        <FlatList
          data={gpus}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={
            gpus.length > 0 ? (
              <CheapestCard onPress={handleCheapest} />
            ) : null
          }
          renderItem={({ item, index }) => (
            <GpuCard
              gpu={item}
              index={index}
              onPress={() => confirmAndLaunch(item)}
            />
          )}
          contentContainerStyle={styles.list}
          onRefresh={() => fetchGpus(parseInt(vramInput, 10) || DEFAULT_MIN_VRAM_GB)}
          refreshing={loading}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: 50,
    paddingBottom: spacing.md,
  },
  title: {
    fontSize: fontSize.xl,
    fontWeight: '700',
    color: colors.text,
  },
  settingsBtn: {
    fontSize: fontSize.md,
    color: colors.primary,
  },
  vramRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  vramLabel: {
    fontSize: fontSize.md,
    color: colors.textDim,
  },
  vramInput: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: fontSize.md,
    color: colors.text,
    width: 60,
    textAlign: 'center',
  },
  filterBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  filterBtnText: {
    color: '#000',
    fontWeight: '600',
    fontSize: fontSize.md,
  },
  error: {
    color: colors.error,
    fontSize: fontSize.sm,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
  },
  loadingText: {
    color: colors.textDim,
    fontSize: fontSize.md,
  },
  list: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
});
