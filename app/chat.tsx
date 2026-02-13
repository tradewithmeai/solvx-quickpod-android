import { useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  Alert,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { useChatStore, type ChatMessage } from '../src/stores/chatStore';
import { usePodStore } from '../src/stores/podStore';
import { useAuthStore } from '../src/stores/authStore';
import { useChat } from '../src/hooks/useChat';
import { ChatBubble } from '../src/components/ChatBubble';
import { ChatInput } from '../src/components/ChatInput';
import { StatusBanner } from '../src/components/StatusBanner';
import { deletePod } from '../src/services/runpodApi';
import { colors, spacing, fontSize } from '../src/constants/theme';

export default function Chat() {
  const messages = useChatStore((s) => s.messages);
  const isStreaming = useChatStore((s) => s.isStreaming);
  const jsonMode = useChatStore((s) => s.jsonMode);
  const toggleJsonMode = useChatStore((s) => s.toggleJsonMode);
  const clearMessages = useChatStore((s) => s.clearMessages);

  const podId = usePodStore((s) => s.podId);
  const gpuName = usePodStore((s) => s.gpuName);
  const gpuCost = usePodStore((s) => s.gpuCost);
  const clearPod = usePodStore((s) => s.clearPod);
  const runpodKey = useAuthStore((s) => s.runpodApiKey);

  const { sendMessage, stopStreaming } = useChat();
  const flatListRef = useRef<FlatList>(null);

  // Auto-scroll on new messages
  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages.length, messages[messages.length - 1]?.content]);

  const handleSend = useCallback(
    (text: string) => {
      // Handle commands
      if (text.startsWith('/')) {
        const cmd = text.toLowerCase().trim();

        if (cmd === '/stop') {
          Alert.alert(
            'Terminate Pod',
            `This will stop billing (${gpuName}). Continue?`,
            [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Terminate',
                style: 'destructive',
                onPress: async () => {
                  if (podId) await deletePod(runpodKey, podId);
                  clearPod();
                  clearMessages();
                  router.replace('/gpu-select');
                },
              },
            ],
          );
          return;
        }

        if (cmd === '/json') {
          toggleJsonMode();
          return;
        }

        if (cmd === '/help') {
          Alert.alert(
            'Commands',
            '/help - Show this message\n/json - Toggle JSON debug mode\n/stop - Terminate pod and stop billing',
          );
          return;
        }
      }

      sendMessage(text);
    },
    [sendMessage, podId, gpuName, runpodKey, clearPod, clearMessages, toggleJsonMode],
  );

  const renderMessage = useCallback(
    ({ item }: { item: ChatMessage }) => <ChatBubble message={item} />,
    [],
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={0}
    >
      <View style={styles.topBar}>
        <Text style={styles.topTitle}>SolvX QuickPod</Text>
      </View>

      <StatusBanner gpuName={gpuName} gpuCost={gpuCost} />

      {jsonMode && (
        <View style={styles.jsonBanner}>
          <Text style={styles.jsonBannerText}>JSON Debug Mode ON</Text>
        </View>
      )}

      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        contentContainerStyle={styles.messages}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>Chat Ready</Text>
            <Text style={styles.emptySubtitle}>
              Type a message to start chatting.{'\n'}
              Commands: /help, /json, /stop
            </Text>
          </View>
        }
      />

      {isStreaming && (
        <Text
          style={styles.streamingHint}
          onPress={stopStreaming}
        >
          Streaming... (tap to stop)
        </Text>
      )}

      <ChatInput onSend={handleSend} disabled={isStreaming} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  topBar: {
    paddingTop: 50,
    paddingBottom: spacing.sm,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.surface,
  },
  topTitle: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
  },
  jsonBanner: {
    backgroundColor: '#2d2000',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
  },
  jsonBannerText: {
    color: colors.warning,
    fontSize: fontSize.sm,
    textAlign: 'center',
    fontWeight: '600',
  },
  messages: {
    paddingVertical: spacing.md,
    flexGrow: 1,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
  emptyTitle: {
    fontSize: fontSize.xl,
    fontWeight: '600',
    color: colors.text,
  },
  emptySubtitle: {
    fontSize: fontSize.md,
    color: colors.textDim,
    textAlign: 'center',
    marginTop: spacing.sm,
    lineHeight: 22,
  },
  streamingHint: {
    textAlign: 'center',
    color: colors.primary,
    fontSize: fontSize.sm,
    paddingVertical: spacing.xs,
  },
});
