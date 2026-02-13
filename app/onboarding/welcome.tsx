import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import * as Linking from 'expo-linking';
import { RUNPOD_REFERRAL_URL } from '../../src/constants/api';
import { colors, spacing, fontSize } from '../../src/constants/theme';

export default function Welcome() {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>SolvX</Text>
        <Text style={styles.title}>QuickPod</Text>
        <Text style={styles.subtitle}>One-click AI chat on cloud GPUs</Text>
      </View>

      <View style={styles.features}>
        <Text style={styles.feature}>Private AI chat from $0.12/hr</Text>
        <Text style={styles.feature}>30+ GPU options with live pricing</Text>
        <Text style={styles.feature}>No data logging, no tracking</Text>
      </View>

      <View style={styles.actions}>
        <Text style={styles.note}>
          You need a RunPod account to use this app.{'\n'}
          Get $5 free credit with a $10 deposit.
        </Text>

        <TouchableOpacity
          style={styles.signupBtn}
          onPress={() => Linking.openURL(RUNPOD_REFERRAL_URL)}
        >
          <Text style={styles.signupText}>Sign Up for RunPod</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.continueBtn}
          onPress={() => router.push('/onboarding/api-key')}
        >
          <Text style={styles.continueText}>I have an account</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
    padding: spacing.lg,
    justifyContent: 'space-between',
  },
  header: {
    alignItems: 'center',
    marginTop: 60,
  },
  logo: {
    fontSize: 42,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: 2,
  },
  title: {
    fontSize: fontSize.xxl,
    fontWeight: '600',
    color: colors.text,
    marginTop: spacing.xs,
  },
  subtitle: {
    fontSize: fontSize.md,
    color: colors.textDim,
    marginTop: spacing.sm,
  },
  features: {
    gap: spacing.md,
    paddingHorizontal: spacing.md,
  },
  feature: {
    fontSize: fontSize.md,
    color: colors.text,
    textAlign: 'center',
  },
  actions: {
    gap: spacing.md,
    marginBottom: 40,
  },
  note: {
    fontSize: fontSize.sm,
    color: colors.textDim,
    textAlign: 'center',
    lineHeight: 20,
  },
  signupBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  signupText: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: '#000',
  },
  continueBtn: {
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  continueText: {
    fontSize: fontSize.lg,
    color: colors.text,
  },
});
