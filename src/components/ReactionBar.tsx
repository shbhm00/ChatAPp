import React from 'react';
import {Pressable, StyleSheet, Text} from 'react-native';
import Animated, {FadeInUp, FadeOutDown} from 'react-native-reanimated';

const EMOJIS = ['🙏', '✨', '🌙'] as const;

type ReactionBarProps = {
  onSelect: (emoji: string) => void;
};

/** Compact emoji picker shown above a message on long-press. */
export function ReactionBar({onSelect}: ReactionBarProps) {
  return (
    <Animated.View
      entering={FadeInUp.duration(160)}
      exiting={FadeOutDown.duration(120)}
      style={styles.container}>
      {EMOJIS.map(emoji => (
        <Pressable
          key={emoji}
          onPress={() => onSelect(emoji)}
          style={({pressed}) => [styles.emojiButton, pressed && styles.pressed]}>
          <Text style={styles.emoji}>{emoji}</Text>
        </Pressable>
      ))}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: -42,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingHorizontal: 8,
    paddingVertical: 4,
    flexDirection: 'row',
    shadowColor: '#000000',
    shadowOpacity: 0.15,
    shadowOffset: {width: 0, height: 2},
    shadowRadius: 8,
    elevation: 3,
    zIndex: 10,
  },
  emojiButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 16,
  },
  pressed: {
    transform: [{scale: 0.94}],
  },
  emoji: {
    fontSize: 22,
  },
});
