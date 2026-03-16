import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  Alert,
  FlatList,
  GestureResponderEvent,
  LayoutAnimation,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  UIManager,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';

import {EndChatOverlay} from '../components/EndChatOverlay';
import {MessageBubble} from '../components/MessageBubble';
import {useChatContext} from '../state/ChatContext';
import {ChatMessage} from '../types/chat';
import {DislikeReason, FeedbackType} from '../types/chat';

if (Platform.OS === 'android') {
  UIManager.setLayoutAnimationEnabledExperimental?.(true);
}

/** Main chat container that coordinates message UI, composer, and session end flow. */
export function ChatScreen() {
  const {messages, setMessages, replyingToId, setReplyingToId} = useChatContext();
  const flatListRef = useRef<FlatList<ChatMessage>>(null);
  const [activeReactionMessageId, setActiveReactionMessageId] = useState<string | null>(null);
  const [composerText, setComposerText] = useState('');
  const [showEndOverlay, setShowEndOverlay] = useState(false);
  const [rating, setRating] = useState(0);

  useEffect(() => {
    flatListRef.current?.scrollToEnd({animated: true});
  }, [messages.length]);

  const messagesById = useMemo(() => {
    return messages.reduce<Record<string, string>>((accumulator, message) => {
      accumulator[message.id] = message.text;
      return accumulator;
    }, {});
  }, [messages]);

  const replyingToText = replyingToId ? messagesById[replyingToId] : undefined;

  /** Sends a new user message and clears composer/reply state. */
  const onSendMessage = () => {
    const trimmed = composerText.trim();
    if (!trimmed) {
      return;
    }

    const message = {
      id: Date.now().toString(),
      sender: 'user' as const,
      text: trimmed,
      timestamp: Date.now(),
      type: 'text' as const,
      replyTo: replyingToId ?? undefined,
    };

    setMessages(previous => [...previous, message]);
    setComposerText('');
    setReplyingToId(null);
  };

  /** Applies selected emoji to the target message and closes reaction bar. */
  const onSelectReaction = (messageId: string, emoji: string) => {
    setMessages(previous =>
      previous.map(message =>
        message.id === messageId ? {...message, reaction: emoji} : message,
      ),
    );
    setActiveReactionMessageId(null);
  };

  /** Opens reactions for a message, or closes if already open. */
  const onOpenReactions = (messageId: string) => {
    setActiveReactionMessageId(previous =>
      previous === messageId ? null : messageId,
    );
  };

  /** Updates AI feedback selection (like/dislike) for a specific message. */
  const onSetFeedbackType = (messageId: string, feedbackType: FeedbackType) => {
    setMessages(previous =>
      previous.map(message =>
        message.id === messageId
          ? {
              ...message,
              feedbackType,
              reaction: feedbackType === 'disliked' ? undefined : message.reaction,
              dislikeReason:
                feedbackType === 'disliked' ? message.dislikeReason : undefined,
            }
          : message,
      ),
    );
  };

  /** Stores selected dislike reason chip for an AI message. */
  const onSetDislikeReason = (messageId: string, reason: DislikeReason) => {
    setMessages(previous =>
      previous.map(message =>
        message.id === messageId ? {...message, dislikeReason: reason} : message,
      ),
    );
  };

  /** Opens end-chat rating overlay with a layout transition. */
  const onPressEndChat = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setShowEndOverlay(true);
  };

  /** Confirms and closes rating overlay after user submits stars. */
  const onSubmitRating = () => {
    Alert.alert('Rating Captured', `You rated this chat ${rating || 0} out of 5 stars.`);
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setShowEndOverlay(false);
  };

  /** Closes active reaction bar only when tapping empty container space. */
  const onTapOutsideReactions = (event: GestureResponderEvent) => {
    if (!activeReactionMessageId) {
      return;
    }

    if (event.target !== event.currentTarget) {
      return;
    }

    setActiveReactionMessageId(null);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.container} onTouchEnd={onTapOutsideReactions}>
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>Astrologer Vikram</Text>
            <Text style={styles.headerSubtitle}>AI + Human Guidance</Text>
          </View>
          <Pressable style={styles.endButton} onPress={onPressEndChat}>
            <Text style={styles.endButtonText}>End Chat</Text>
          </Pressable>
        </View>

        <FlatList
          ref={flatListRef}
          style={styles.list}
          contentContainerStyle={styles.messagesList}
          data={messages}
          keyExtractor={item => item.id}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          renderItem={({item}) => (
            <MessageBubble
              message={item}
              replyPreviewText={item.replyTo ? messagesById[item.replyTo] : undefined}
              isReactionOpen={activeReactionMessageId === item.id}
              onOpenReactions={onOpenReactions}
              onReactionSelect={onSelectReaction}
              onSwipeReply={setReplyingToId}
              onSetFeedbackType={onSetFeedbackType}
              onSetDislikeReason={onSetDislikeReason}
            />
          )}
          onScrollBeginDrag={() => setActiveReactionMessageId(null)}
        />

        <View style={styles.composerWrap}>
          {replyingToText ? (
            <View style={styles.replyingBanner}>
              <View style={styles.replyingTextWrap}>
                <Text style={styles.replyingLabel}>Replying to...</Text>
                <Text numberOfLines={1} style={styles.replyingText}>
                  {replyingToText}
                </Text>
              </View>
              <Pressable onPress={() => setReplyingToId(null)}>
                <Text style={styles.cancelReply}>Cancel</Text>
              </Pressable>
            </View>
          ) : null}

          <View style={styles.inputRow}>
            <TextInput
              value={composerText}
              onChangeText={setComposerText}
              placeholder="Type your message"
              placeholderTextColor="#9CA3AF"
              style={styles.input}
            />
            <Pressable style={styles.sendButton} onPress={onSendMessage}>
              <Text style={styles.sendButtonText}>Send</Text>
            </Pressable>
          </View>
        </View>
      </View>

      <EndChatOverlay
        visible={showEndOverlay}
        rating={rating}
        onRate={value => {
          LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
          setRating(value);
        }}
        onSubmit={onSubmitRating}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  headerSubtitle: {
    marginTop: 2,
    color: '#6B7280',
    fontSize: 12,
  },
  endButton: {
    backgroundColor: '#7F1D1D',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  endButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 12,
  },
  messagesList: {
    paddingTop: 6,
    paddingBottom: 14,
  },
  list: {
    flex: 1,
  },
  composerWrap: {
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  replyingBanner: {
    marginBottom: 8,
    backgroundColor: '#F3F4F6',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#7C3AED',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    columnGap: 12,
  },
  replyingTextWrap: {
    flex: 1,
  },
  replyingLabel: {
    color: '#6B7280',
    fontSize: 11,
  },
  replyingText: {
    color: '#1F2937',
    marginTop: 2,
  },
  cancelReply: {
    color: '#6D28D9',
    fontWeight: '600',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 10,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 24,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: '#111827',
  },
  sendButton: {
    backgroundColor: '#6D28D9',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  sendButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
