import React from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {BlurView} from '@react-native-community/blur';
import Animated, {FadeIn, FadeOut, LinearTransition} from 'react-native-reanimated';

type EndChatOverlayProps = {
  visible: boolean;
  rating: number;
  onRate: (rating: number) => void;
  onSubmit: () => void;
};

/** Full-screen blurred modal used to collect end-of-session star rating. */
export function EndChatOverlay({
  visible,
  rating,
  onRate,
  onSubmit,
}: EndChatOverlayProps) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <Animated.View
        entering={FadeIn.duration(180)}
        exiting={FadeOut.duration(140)}
        style={styles.root}>
        <BlurView blurType="dark" blurAmount={10} style={StyleSheet.absoluteFill} />
        <View style={styles.card}>
          <Text style={styles.title}>Thank You</Text>
          <Text style={styles.subtitle}>Your spiritual session has ended.</Text>
          <Animated.View layout={LinearTransition} style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map(star => (
              <Pressable key={star} onPress={() => onRate(star)} style={styles.starButton}>
                <Text style={[styles.star, star <= rating && styles.starActive]}>★</Text>
              </Pressable>
            ))}
          </Animated.View>
          <TouchableOpacity style={styles.submitButton} onPress={onSubmit}>
            <Text style={styles.submitText}>Submit Rating</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    borderRadius: 16,
    backgroundColor: '#FFFFFFEE',
    paddingVertical: 22,
    paddingHorizontal: 18,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
  },
  subtitle: {
    marginTop: 8,
    marginBottom: 16,
    color: '#374151',
    textAlign: 'center',
  },
  starsRow: {
    flexDirection: 'row',
    marginBottom: 18,
  },
  starButton: {
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  star: {
    fontSize: 34,
    color: '#9CA3AF',
  },
  starActive: {
    color: '#F59E0B',
  },
  submitButton: {
    backgroundColor: '#111827',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  submitText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
