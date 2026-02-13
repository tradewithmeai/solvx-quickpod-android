import { View, Text, StyleSheet } from 'react-native';
import { formatPrice } from '../utils/formatting';
import { HF_MODEL_ID } from '../constants/model';
import { colors, spacing, fontSize } from '../constants/theme';

interface Props {
  gpuName: string;
  gpuCost: number;
}

export function StatusBanner({ gpuName, gpuCost }: Props) {
  const modelShort = 'Mistral-7B';

  return (
    <View style={styles.banner}>
      <Text style={styles.text}>
        {gpuName} &middot; {formatPrice(gpuCost)} &middot; {modelShort}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: colors.surface,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  text: {
    fontSize: fontSize.sm,
    color: colors.textDim,
    textAlign: 'center',
  },
});
