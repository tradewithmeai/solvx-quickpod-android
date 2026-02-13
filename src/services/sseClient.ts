import { VLLM_CHAT_URL } from '../constants/api';
import {
  HF_MODEL_ID,
  SYSTEM_PROMPT,
  DEFAULT_TEMPERATURE,
  DEFAULT_MAX_TOKENS,
} from '../constants/model';
import type { ChatMessage } from '../stores/chatStore';

interface StreamOptions {
  podId: string;
  vllmKey: string;
  messages: ChatMessage[];
  onToken: (token: string) => void;
  onDone: () => void;
  onError: (err: string) => void;
}

export function streamChat(opts: StreamOptions): { abort: () => void } {
  const { podId, vllmKey, messages, onToken, onDone, onError } = opts;

  // Build messages array for the API
  const apiMessages: { role: string; content: string }[] = [
    { role: 'system', content: SYSTEM_PROMPT },
  ];
  for (const m of messages) {
    if (m.role === 'user' || m.role === 'assistant') {
      apiMessages.push({ role: m.role, content: m.content });
    }
  }

  const body = JSON.stringify({
    model: HF_MODEL_ID,
    messages: apiMessages,
    temperature: DEFAULT_TEMPERATURE,
    max_tokens: DEFAULT_MAX_TOKENS,
    stream: true,
  });

  const xhr = new XMLHttpRequest();
  xhr.open('POST', VLLM_CHAT_URL(podId));
  xhr.setRequestHeader('Content-Type', 'application/json');
  xhr.setRequestHeader('Authorization', `Bearer ${vllmKey}`);

  let lastIndex = 0;
  let buffer = '';

  xhr.onprogress = () => {
    const newData = xhr.responseText.substring(lastIndex);
    lastIndex = xhr.responseText.length;
    buffer += newData;

    // Process complete SSE lines
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? ''; // Keep incomplete line in buffer

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || !trimmed.startsWith('data: ')) continue;

      const payload = trimmed.slice(6); // Remove "data: "
      if (payload === '[DONE]') {
        onDone();
        return;
      }

      try {
        const parsed = JSON.parse(payload);
        const token = parsed?.choices?.[0]?.delta?.content;
        if (token) onToken(token);
      } catch {
        // Skip malformed chunks
      }
    }
  };

  xhr.onload = () => {
    // Process any remaining buffer
    if (buffer.trim()) {
      const trimmed = buffer.trim();
      if (trimmed.startsWith('data: ')) {
        const payload = trimmed.slice(6);
        if (payload === '[DONE]') {
          onDone();
          return;
        }
        try {
          const parsed = JSON.parse(payload);
          const token = parsed?.choices?.[0]?.delta?.content;
          if (token) onToken(token);
        } catch {
          // Skip
        }
      }
    }
    onDone();
  };

  xhr.onerror = () => {
    onError('Network error during streaming');
  };

  xhr.ontimeout = () => {
    onError('Streaming request timed out');
  };

  xhr.timeout = 120000;
  xhr.send(body);

  return {
    abort: () => {
      try {
        xhr.abort();
      } catch {
        // Already done
      }
    },
  };
}
