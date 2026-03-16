export type MessageSender =
  | 'system'
  | 'user'
  | 'ai_astrologer'
  | 'human_astrologer';

export type MessageKind = 'event' | 'text' | 'ai' | 'human';

export type FeedbackType = 'liked' | 'disliked' | null;

export interface ChatMessage {
  id: string;
  sender: MessageSender;
  text: string;
  timestamp: number;
  type: MessageKind;
  replyTo?: string;
  reaction?: string;
  hasFeedback?: boolean;
  feedbackType?: FeedbackType;
  dislikeReason?: string;
}

export const DISLIKE_REASONS = ['Inaccurate', 'Too Vague', 'Too Long'] as const;

export type DislikeReason = (typeof DISLIKE_REASONS)[number];
