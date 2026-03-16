import React, {memo} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {Gesture, GestureDetector} from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  interpolate,
  LinearTransition,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import {DISLIKE_REASONS, DislikeReason} from '../types/chat';
import {ChatMessage, FeedbackType} from '../types/chat';
import {ReactionBar} from './ReactionBar';

type MessageBubbleProps = {
  message: ChatMessage;
  replyPreviewText?: string;
  isReactionOpen: boolean;
  onOpenReactions: (messageId: string) => void;
  onReactionSelect: (messageId: string, emoji: string) => void;
  onSwipeReply: (messageId: string) => void;
  onSetFeedbackType: (messageId: string, feedbackType: FeedbackType) => void;
  onSetDislikeReason: (messageId: string, reason: DislikeReason) => void;
};

/**
 * Single chat bubble with swipe-to-reply, long-press reactions,
 * and AI feedback actions.
 */
function MessageBubbleComponent({
  message,
  replyPreviewText,
  isReactionOpen,
  onOpenReactions,
  onReactionSelect,
  onSwipeReply,
  onSetFeedbackType,
  onSetDislikeReason,
}: MessageBubbleProps) {
  const isSystem = message.sender === 'system';
  const isUser = message.sender === 'user';
  const isAi = message.sender === 'ai_astrologer';

  const translateX = useSharedValue(0);
  const pressScale = useSharedValue(1);

  /** Pan gesture reveals reply affordance and triggers reply target on release. */
  const pan = Gesture.Pan()
    .enabled(!isSystem)
    .activeOffsetX([12, 999])
    .failOffsetY([-10, 10])
    .onUpdate(event => {
      'worklet';
      if (event.translationX <= 0) {
        translateX.value = 0;
        return;
      }
      translateX.value = Math.min(event.translationX, 92);
    })
    .onEnd(() => {
      'worklet';
      const shouldReply = translateX.value > 58;
      translateX.value = withSpring(0, {
        damping: 16,
        stiffness: 180,
      });

      if (shouldReply) {
        runOnJS(onSwipeReply)(message.id);
      }
    });

  /** Long press opens emoji reactions for this message. */
  const longPress = Gesture.LongPress()
    .enabled(!isSystem)
    .minDuration(260)
    .maxDistance(14)
    .shouldCancelWhenOutside(true)
    .onBegin(() => {
      'worklet';
      pressScale.value = withTiming(1.01, {duration: 90});
    })
    .onStart(() => {
      'worklet';
      runOnJS(onOpenReactions)(message.id);
    })
    .onFinalize(() => {
      'worklet';
      pressScale.value = withTiming(1, {duration: 90});
    });

  const gesture = Gesture.Simultaneous(pan, longPress);

  const bubbleAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{translateX: translateX.value}, {scale: pressScale.value}],
    };
  });

  const replyIconAnimatedStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      translateX.value,
      [0, 25, 52],
      [0, 0.45, 1],
      Extrapolation.CLAMP,
    );

    const scale = interpolate(
      translateX.value,
      [0, 50],
      [0.7, 1],
      Extrapolation.CLAMP,
    );

    return {
      opacity,
      transform: [{scale}],
    };
  });

  if (isSystem) {
    return (
      <View style={styles.systemWrap}>
        <Text style={styles.systemText}>{message.text}</Text>
      </View>
    );
  }

  return (
    <View style={[styles.row, isUser ? styles.userRow : styles.otherRow]}>
      <Animated.Text style={[styles.replyIcon, replyIconAnimatedStyle]}>↩︎</Animated.Text>
      <GestureDetector gesture={gesture}>
        <Animated.View style={[styles.bubbleWrap, bubbleAnimatedStyle]}>
          {isReactionOpen ? (
            <ReactionBar onSelect={emoji => onReactionSelect(message.id, emoji)} />
          ) : null}
          {replyPreviewText ? (
            <View style={styles.replyPreview}>
              <Text style={styles.replyPreviewText} numberOfLines={1}>
                Replying to: {replyPreviewText}
              </Text>
            </View>
          ) : null}
          <View
            style={[
              styles.bubble,
              isUser ? styles.userBubble : styles.otherBubble,
              isAi && styles.aiBubble,
            ]}>
            <Text style={[styles.messageText, isUser && styles.userText]}>{message.text}</Text>
          </View>
          {message.reaction ? <Text style={styles.reactionText}>{message.reaction}</Text> : null}

          {isAi ? (
            <View style={styles.feedbackWrap}>
              <View style={styles.feedbackRow}>
                <Pressable
                  onPress={() => onSetFeedbackType(message.id, 'liked')}
                  style={[
                    styles.feedbackButton,
                    message.feedbackType === 'liked' && styles.feedbackButtonActive,
                  ]}>
                  <Text
                    style={[
                      styles.feedbackButtonText,
                      message.feedbackType === 'liked' && styles.feedbackButtonTextActive,
                    ]}>
                    👍 Like
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => onSetFeedbackType(message.id, 'disliked')}
                  style={[
                    styles.feedbackButton,
                    message.feedbackType === 'disliked' && styles.feedbackButtonActive,
                  ]}>
                  <Text
                    style={[
                      styles.feedbackButtonText,
                      message.feedbackType === 'disliked' && styles.feedbackButtonTextActive,
                    ]}>
                    👎 Dislike
                  </Text>
                </Pressable>
              </View>

              {message.feedbackType === 'disliked' ? (
                <Animated.View layout={LinearTransition.duration(180)} style={styles.chipRow}>
                  {DISLIKE_REASONS.map(reason => (
                    <Pressable
                      key={reason}
                      onPress={() => onSetDislikeReason(message.id, reason)}
                      style={[
                        styles.reasonChip,
                        message.dislikeReason === reason && styles.reasonChipActive,
                      ]}>
                      <Text
                        style={[
                          styles.reasonChipText,
                          message.dislikeReason === reason && styles.reasonChipTextActive,
                        ]}>
                        {reason}
                      </Text>
                    </Pressable>
                  ))}
                </Animated.View>
              ) : null}
            </View>
          ) : null}
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

export const MessageBubble = memo(MessageBubbleComponent);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    marginVertical: 8,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  userRow: {
    justifyContent: 'flex-end',
  },
  otherRow: {
    justifyContent: 'flex-start',
  },
  bubbleWrap: {
    maxWidth: '84%',
  },
  bubble: {
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  userBubble: {
    backgroundColor: '#1D4ED8',
    borderBottomRightRadius: 4,
  },
  otherBubble: {
    backgroundColor: '#E5E7EB',
    borderBottomLeftRadius: 4,
  },
  aiBubble: {
    backgroundColor: '#EDE9FE',
  },
  messageText: {
    color: '#111827',
    lineHeight: 20,
  },
  userText: {
    color: '#FFFFFF',
  },
  systemWrap: {
    marginVertical: 8,
    alignItems: 'center',
    paddingHorizontal: 22,
  },
  systemText: {
    backgroundColor: '#FEF3C7',
    color: '#92400E',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 12,
    fontSize: 12,
    textAlign: 'center',
  },
  replyIcon: {
    marginHorizontal: 8,
    fontSize: 20,
    color: '#6B7280',
  },
  replyPreview: {
    marginBottom: 6,
    marginLeft: 2,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderLeftWidth: 2,
    borderLeftColor: '#6D28D9',
  },
  replyPreviewText: {
    fontSize: 12,
    color: '#4B5563',
  },
  reactionText: {
    marginTop: 4,
    marginLeft: 8,
    fontSize: 17,
  },
  feedbackWrap: {
    marginTop: 8,
  },
  feedbackRow: {
    flexDirection: 'row',
    columnGap: 8,
  },
  feedbackButton: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
  },
  feedbackButtonActive: {
    borderColor: '#111827',
    backgroundColor: '#111827',
  },
  feedbackButtonText: {
    fontSize: 12,
    color: '#111827',
    fontWeight: '500',
  },
  feedbackButtonTextActive: {
    color: '#FFFFFF',
  },
  chipRow: {
    marginTop: 8,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  reasonChip: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: '#FFFFFF',
  },
  reasonChipActive: {
    borderColor: '#7C3AED',
    backgroundColor: '#F5F3FF',
  },
  reasonChipText: {
    color: '#374151',
    fontSize: 12,
  },
  reasonChipTextActive: {
    color: '#5B21B6',
    fontWeight: '600',
  },
});
