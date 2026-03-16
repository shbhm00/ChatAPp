# MyNaksh Frontend Assessment – Intelligent Chat Enhancements

This submission implements the requested interactive chat experience using:
- React Native (0.83.x, new architecture enabled)
- React Native Reanimated 3.x
- React Native Gesture Handler (Gesture API)

## Assignment Coverage

### Part A — Interactive Message Actions

#### 1) Swipe-to-Reply
- Right swipe on non-system messages reveals a reply indicator.
- On release, bubble springs back to origin (`withSpring`).
- Crossing threshold sets reply target in composer.
- Composer shows “Replying to…” preview with cancel action.

#### 2) Message Reactions (Long Press)
- Long-press opens a compact horizontal reaction bar.
- Fixed emojis: 🙏 ✨ 🌙
- Selecting one attaches reaction below message bubble.
- Repeated long-press toggles reaction bar for same message.
- Tapping outside empty area closes active reaction bar.

### Part B — AI Feedback & Session Flow

#### 1) AI Dislike Feedback
- AI messages render Like / Dislike controls.
- Selecting Dislike expands chips with smooth layout transition:
	- Inaccurate
	- Too Vague
	- Too Long
- Selected reason is persisted in local message state.

#### 2) Session Termination & Rating
- Header includes “End Chat” CTA.
- Press opens full-screen blurred overlay.
- Overlay contains:
	- Thank You message
	- 5-star rating component
- Uses layout animation for transition smoothness.
- Submit shows alert confirming rating capture.

#### 3) Mock Data Initialization
- Initial messages are loaded from the exact assignment payload.

## UX & Animation Decisions

- Kept motion subtle (no heavy transforms):
	- short fade/translate for reaction bar
	- spring reset for swipe-to-reply
	- lightweight scale feedback on long press
- Gesture tuning prioritizes chat usability:
	- horizontal pan only for reply (`activeOffsetX`)
	- vertical movement fails pan (`failOffsetY`) to preserve list scroll
	- long-press has distance guard to avoid accidental triggers
- Auto-scroll to bottom when new messages are appended to keep chat continuity.

## Performance Notes (UI thread vs JS thread)

- UI thread (Reanimated worklets):
	- swipe translation updates
	- gesture threshold handling for fluid response
	- spring reset animation
- JS thread:
	- state updates (reply target, reactions, feedback, rating)
	- alert presentation and message append logic
- `runOnJS` is used only when gesture worklets must trigger React state changes.

## State Management Choice

- Chosen approach: React Context + local component state.
- Why Context was selected:
	- the assignment is centered around a single interactive screen, not a large multi-screen data flow
	- shared state is small and well-defined (`messages` and `replyingToId`)
	- most UI state is ephemeral and screen-specific, so colocating it keeps the implementation easier to reason about
	- avoids introducing boilerplate and abstraction cost that would not add value in this scope
- Why not Redux for this submission:
	- Redux would be useful for larger applications with server synchronization, normalized entities, middleware, and complex cross-screen updates
	- for this task, it would add setup and ceremony without improving gesture or animation quality
- Why not Zustand for this submission:
	- Zustand would also work well here, but the current shared state size does not justify introducing another dependency
	- Context keeps the solution dependency-light and easier to explain during review
- Final split of responsibility:
	- Context (`ChatProvider`) stores shared chat session state:
		- message list
		- active reply target
	- screen-local state stores ephemeral UI:
		- active reaction bar message
		- composer text
		- rating overlay visibility
		- selected rating value

## Project Structure

```text
src/
	components/
		EndChatOverlay.tsx
		MessageBubble.tsx
		ReactionBar.tsx
	data/
		mockMessages.ts
	screens/
		ChatScreen.tsx
	state/
		ChatContext.tsx
	types/
		chat.ts
```

## Run Instructions

### Prerequisites
- Node.js 20.19.4+
- Xcode + CocoaPods (for iOS)
- Android Studio + SDK (for Android)

### Install

```sh
npm install
```

### iOS Pods

```sh
cd ios
pod install
cd ..
```

### Start Metro

```sh
npm start
```

### Run App

Android:
```sh
npm run android
```

iOS:
```sh
npm run ios
```

