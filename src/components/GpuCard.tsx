import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import type { GpuOption } from '../services/runpodGraphql';
import { formatPrice, formatVram } from '../utils/formatting';
import { colors, spacing, fontSize } from '../constants/theme';

interface Props {
  gpu: GpuOption;
  index: number;
  onPress: () => void;
}

export function GpuCard({ gpu, index, onPress }: Props) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.row}>
        <View style={styles.info}>
          <Text style={styles.name}>{gpu.displayName}</Text>
          <Text style={styles.detail}>
            {formatVram(gpu.vramGb)} &middot;{' '}
            {gpu.secure ? 'Secure' : 'Community'}
          </Text>
        </View>
        <Text style={styles.price}>{formatPrice(gpu.priceHr)}</Text>
      </View>
    </TouchableOpacity>
  );
}

interface CheapestCardProps {
  onPress: () => void;
}

export function CheapestCard({ onPress }: CheapestCardProps) {
  return (
    <TouchableOpacity style={[styles.card, styles.cheapestCard]} onPress={onPress} activeOpacity={0.7}>
      <Text style={styles.cheapestTitle}>Cheapest Available</Text>
      <Text style={styles.cheapestDesc}>Auto-select lowest price for your VRAM needs</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  cheapestCard: {
    borderColor: colors.primary,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.text,
  },
  detail: {
    fontSize: fontSize.sm,
    color: colors.textDim,
    marginTop: 2,
  },
  price: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.success,
  },
  cheapestTitle: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.primary,
  },
  cheapestDesc: {
    fontSize: fontSize.sm,
    color: colors.textDim,
    marginTop: 2,
  },
});
