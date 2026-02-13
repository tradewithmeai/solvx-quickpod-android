import { create } from 'zustand';
import { MAX_HISTORY_TURNS } from '../constants/model';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
}

interface ChatState {
  messages: ChatMessage[];
  isStreaming: boolean;
  jsonMode: boolean;
  addMessage: (msg: ChatMessage) => void;
  updateLastAssistant: (content: string) => void;
  setStreaming: (v: boolean) => void;
  toggleJsonMode: () => void;
  clearMessages: () => void;
}

export const useChatStore = create<ChatState>()((set, get) => ({
  messages: [],
  isStreaming: false,
  jsonMode: false,

  addMessage: (msg) => {
    const msgs = [...get().messages, msg];
    // Keep only last N turns (each turn = user + assistant = 2 messages)
    const maxMessages = MAX_HISTORY_TURNS * 2;
    const trimmed = msgs.length > maxMessages ? msgs.slice(-maxMessages) : msgs;
    set({ messages: trimmed });
  },

  updateLastAssistant: (content) => {
    const msgs = [...get().messages];
    for (let i = msgs.length - 1; i >= 0; i--) {
      if (msgs[i].role === 'assistant') {
        msgs[i] = { ...msgs[i], content };
        break;
      }
    }
    set({ messages: msgs });
  },

  setStreaming: (v) => set({ isStreaming: v }),
  toggleJsonMode: () => set({ jsonMode: !get().jsonMode }),
  clearMessages: () => set({ messages: [], isStreaming: false }),
}));
