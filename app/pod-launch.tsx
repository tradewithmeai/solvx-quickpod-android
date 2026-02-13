import { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { usePodLaunch } from '../src/hooks/usePodLaunch';
import { usePodStore } from '../src/stores/podStore';
import { useAuthStore } from '../src/stores/authStore';
import { deletePod } from '../src/services/runpodApi';
import { formatPrice } from '../src/utils/formatting';
import { colors, spacing, fontSize } from '../src/constants/theme';

const STAGES = [
  'Creating pod...',
  'Finding available GPU...',
  'GPU assigned, preparing container...',
  'Container starting...',
  'GPU pod is running!',
  'Loading AI model...',
  'Ready!',
];

export default function PodLaunch() {
  const { launch, cancel, error } = usePodLaunch();
  const status = usePodStore((s) => s.status);
  const stage = usePodStore((s) => s.stage);
  const gpuName = usePodStore((s) => s.gpuName);
  const gpuCost = usePodStore((s) => s.gpuCost);
  const podId = usePodStore((s) => s.podId);
  const runpodKey = useAuthStore((s) => s.runpodApiKey);
  const launchedRef = useRef(false);

  useEffect(() => {
    if (!launchedRef.current) {
      launchedRef.current = true;
      launch();
    }
  }, []);

  useEffect(() => {
    if (status === 'ready') {
      const timer = setTimeout(() => {
        router.replace('/chat');
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [status]);

  const handleCancel = () => {
    Alert.alert(
      'Cancel Launch',
      'This will terminate the pod. Continue?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            if (podId) {
              await deletePod(runpodKey, podId);
            }
            cancel();
            router.replace('/gpu-select');
          },
        },
      ],
    );
  };

  const currentStageIdx = STAGES.indexOf(stage);
  const isReady = status === 'ready';

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Launching Pod</Text>
        <Text style={styles.gpu}>
          {gpuName} &middot; {formatPrice(gpuCost)}
        </Text>
      </View>

      <View style={styles.stagesContainer}>
        {STAGES.map((s, i) => {
          const isPast = i < currentStageIdx;
          const isCurrent = i === currentStageIdx;
          const isFuture = i > currentStageIdx;

          return (
            <View key={s} style={styles.stageRow}>
              <View
                style={[
                  styles.dot,
                  isPast && styles.dotDone,
                  isCurrent && styles.dotCurrent,
                ]}
              />
              <Text
                style={[
                  styles.stageText,
                  isPast && styles.stageTextDone,
                  isCurrent && styles.stageTextCurrent,
                  isFuture && styles.stageTextFuture,
                ]}
              >
                {s}
              </Text>
              {isCurrent && !isReady && (
                <ActivityIndicator
                  size="small"
                  color={colors.primary}
                  style={styles.spinner}
                />
              )}
            </View>
          );
        })}
      </View>

      {error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity
            style={styles.retryBtn}
            onPress={() => {
              launchedRef.current = false;
              launch();
            }}
          >
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {!isReady && !error && (
        <TouchableOpacity style={styles.cancelBtn} onPress={handleCancel}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
      )}

      {isReady && (
        <Text style={styles.readyText}>Entering chat...</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
    padding: spacing.lg,
  },
  header: {
    marginTop: 50,
    marginBottom: spacing.xl,
  },
  title: {
    fontSize: fontSize.xl,
    fontWeight: '700',
    color: colors.text,
  },
  gpu: {
    fontSize: fontSize.md,
    color: colors.textDim,
    marginTop: spacing.xs,
  },
  stagesContainer: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.lg,
  },
  stageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.surfaceLight,
  },
  dotDone: {
    backgroundColor: colors.success,
  },
  dotCurrent: {
    backgroundColor: colors.primary,
  },
  stageText: {
    fontSize: fontSize.md,
    color: colors.textDim,
  },
  stageTextDone: {
    color: colors.success,
  },
  stageTextCurrent: {
    color: colors.text,
    fontWeight: '600',
  },
  stageTextFuture: {
    color: colors.surfaceLight,
  },
  spinner: {
    marginLeft: spacing.xs,
  },
  errorContainer: {
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  errorText: {
    color: colors.error,
    fontSize: fontSize.md,
    textAlign: 'center',
  },
  retryBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  retryText: {
    color: '#000',
    fontWeight: '600',
    fontSize: fontSize.md,
  },
  cancelBtn: {
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 40,
  },
  cancelText: {
    color: colors.error,
    fontSize: fontSize.md,
  },
  readyText: {
    color: colors.success,
    fontSize: fontSize.lg,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 40,
  },
});
