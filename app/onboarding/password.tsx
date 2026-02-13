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
import { useAuthStore } from '../../src/stores/authStore';
import { colors, spacing, fontSize } from '../../src/constants/theme';

export default function Password() {
  const setVllmApiKey = useAuthStore((s) => s.setVllmApiKey);
  const setOnboardingComplete = useAuthStore((s) => s.setOnboardingComplete);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleFinish = () => {
    const trimmed = password.trim();
    if (trimmed.length < 4) {
      setError('Password must be at least 4 characters');
      return;
    }
    setVllmApiKey(trimmed);
    setOnboardingComplete(true);
    router.replace('/gpu-select');
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.inner}>
        <View style={styles.header}>
          <Text style={styles.step}>Step 2 of 2</Text>
          <Text style={styles.title}>Connection Key</Text>
          <Text style={styles.desc}>
            Create a password for your AI server connection.
            This protects your GPU pod from unauthorized access.
          </Text>
        </View>

        <View style={styles.inputGroup}>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={(t) => { setPassword(t); setError(''); }}
            placeholder="Create a connection key"
            placeholderTextColor={colors.textDim}
            autoCapitalize="none"
            autoCorrect={false}
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Text style={styles.hint}>
            Minimum 4 characters. You can change this later in settings.
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.btn, password.length < 4 && styles.btnDisabled]}
          onPress={handleFinish}
        >
          <Text style={styles.btnText}>Start Using QuickPod</Text>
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
  inputGroup: {
    gap: spacing.sm,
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
  hint: {
    color: colors.textDim,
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
