import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import * as Linking from 'expo-linking';
import { useAuthStore } from '../../src/stores/authStore';
import { RUNPOD_SETTINGS_URL } from '../../src/constants/api';
import { colors, spacing, fontSize } from '../../src/constants/theme';

export default function ApiKey() {
  const setRunpodApiKey = useAuthStore((s) => s.setRunpodApiKey);
  const [key, setKey] = useState('');
  const [error, setError] = useState('');

  const handleContinue = () => {
    const trimmed = key.trim();
    if (trimmed.length < 10) {
      setError('API key must be at least 10 characters');
      return;
    }
    setRunpodApiKey(trimmed);
    router.push('/onboarding/password');
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.inner}>
        <View style={styles.header}>
          <Text style={styles.step}>Step 1 of 2</Text>
          <Text style={styles.title}>RunPod API Key</Text>
          <Text style={styles.desc}>
            Your API key connects this app to RunPod's GPU cloud.
            It stays on your device and is never shared.
          </Text>
        </View>

        <View style={styles.instructions}>
          <Text style={styles.instructionTitle}>How to get your key:</Text>
          <Text style={styles.instruction}>1. Open RunPod Settings</Text>
          <Text style={styles.instruction}>2. Go to "API Keys"</Text>
          <Text style={styles.instruction}>3. Create a new key or copy existing</Text>

          <TouchableOpacity
            style={styles.linkBtn}
            onPress={() => Linking.openURL(RUNPOD_SETTINGS_URL)}
          >
            <Text style={styles.linkText}>Open RunPod Settings</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.inputGroup}>
          <TextInput
            style={styles.input}
            value={key}
            onChangeText={(t) => { setKey(t); setError(''); }}
            placeholder="Paste your API key here"
            placeholderTextColor={colors.textDim}
            autoCapitalize="none"
            autoCorrect={false}
            secureTextEntry
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}
        </View>

        <TouchableOpacity
          style={[styles.btn, key.length < 10 && styles.btnDisabled]}
          onPress={handleContinue}
        >
          <Text style={styles.btnText}>Continue</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  inner: {
    flex: 1,
    padding: spacing.lg,
    justifyContent: 'space-between',
  },
  header: {
    marginTop: 40,
  },
  step: {
    fontSize: fontSize.sm,
    color: colors.primary,
    fontWeight: '600',
  },
  title: {
    fontSize: fontSize.xl,
    fontWeight: '700',
    color: colors.text,
    marginTop: spacing.sm,
  },
  desc: {
    fontSize: fontSize.md,
    color: colors.textDim,
    marginTop: spacing.sm,
    lineHeight: 22,
  },
  instructions: {
    gap: spacing.sm,
  },
  instructionTitle: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.text,
  },
  instruction: {
    fontSize: fontSize.md,
    color: colors.textDim,
  },
  linkBtn: {
    backgroundColor: colors.surface,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  linkText: {
    color: colors.primary,
    fontSize: fontSize.md,
    fontWeight: '500',
  },
  inputGroup: {
    gap: spacing.xs,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 14,
    fontSize: fontSize.md,
    color: colors.text,
  },
  error: {
    color: colors.error,
    fontSize: fontSize.sm,
  },
  btn: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 40,
  },
  btnDisabled: {
    opacity: 0.4,
  },
  btnText: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: '#000',
  },
});
