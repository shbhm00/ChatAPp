import React, {createContext, ReactNode, useContext, useMemo, useState} from 'react';

import {INITIAL_MESSAGES} from '../data/mockMessages';
import {ChatMessage} from '../types/chat';

type ChatContextValue = {
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  replyingToId: string | null;
  setReplyingToId: React.Dispatch<React.SetStateAction<string | null>>;
};

const ChatContext = createContext<ChatContextValue | null>(null);

type ChatProviderProps = {
  children: ReactNode;
};

/** Provides shared chat state (messages + active reply target) to the app tree. */
export function ChatProvider({children}: ChatProviderProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [replyingToId, setReplyingToId] = useState<string | null>(null);

  const value = useMemo(
    () => ({
      messages,
      setMessages,
      replyingToId,
      setReplyingToId,
    }),
    [messages, replyingToId],
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChatContext() {
  /** Guarded consumer hook for chat context. */
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChatContext must be used inside ChatProvider');
  }
  return context;
}
