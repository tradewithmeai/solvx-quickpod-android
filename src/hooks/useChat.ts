import { useCallback, useRef } from 'react';
import { useChatStore, type ChatMessage } from '../stores/chatStore';
import { usePodStore } from '../stores/podStore';
import { useAuthStore } from '../stores/authStore';
import { streamChat } from '../services/sseClient';

function makeId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function useChat() {
  const addMessage = useChatStore((s) => s.addMessage);
  const updateLastAssistant = useChatStore((s) => s.updateLastAssistant);
  const setStreaming = useChatStore((s) => s.setStreaming);
  const messages = useChatStore((s) => s.messages);
  const isStreaming = useChatStore((s) => s.isStreaming);

  const podId = usePodStore((s) => s.podId);
  const vllmKey = useAuthStore((s) => s.vllmApiKey);

  const abortRef = useRef<{ abort: () => void } | null>(null);
  const accRef = useRef('');

  const sendMessage = useCallback(
    (text: string) => {
      if (isStreaming || !podId) return;

      // Add user message
      const userMsg: ChatMessage = {
        id: makeId(),
        role: 'user',
        content: text,
        timestamp: Date.now(),
      };
      addMessage(userMsg);

      // Add empty assistant message to stream into
      const assistantMsg: ChatMessage = {
        id: makeId(),
        role: 'assistant',
        content: '',
        timestamp: Date.now(),
      };
      addMessage(assistantMsg);
      setStreaming(true);
      accRef.current = '';

      // Get current messages including the new user message
      const allMessages = [...useChatStore.getState().messages];

      abortRef.current = streamChat({
        podId,
        vllmKey,
        messages: allMessages.filter((m) => m.role !== 'assistant' || m.content !== ''),
        onToken: (token) => {
          accRef.current += token;
          updateLastAssistant(accRef.current);
        },
        onDone: () => {
          setStreaming(false);
          abortRef.current = null;
        },
        onError: (err) => {
          updateLastAssistant(accRef.current || `Error: ${err}`);
          setStreaming(false);
          abortRef.current = null;
        },
      });
    },
    [podId, vllmKey, isStreaming, addMessage, updateLastAssistant, setStreaming],
  );

  const stopStreaming = useCallback(() => {
    abortRef.current?.abort();
    setStreaming(false);
  }, [setStreaming]);

  return { sendMessage, stopStreaming };
}
