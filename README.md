# Signova — Learn to Sign. Connect Beyond Words.

Signova is an inclusive, gamified American Sign Language (ASL) learning web application built with React, TypeScript, and Tailwind CSS.

> **Mission:** Making communication accessible to everyone.

## Features

- **5-Step Onboarding & Immediate Guest Mode:** Start learning right away with local browser persistence (`localStorage`)—no account required.
- **Lumi Mascot Companion:** An expressive SVG companion with 7 emotional states and non-shaming contextual encouragement.
- **9-Unit ASL Curriculum & Verified Reference Library:** Covers the A–Z Manual Alphabet, Numbers, Basic Greetings, People & Family, Everyday Life, Emotions, ASL Grammar & Non-Manual Markers, Real Conversations, and Deaf Culture.
- **8 Interactive Lesson Formats:** Watch & Learn, Identify the Sign, Multiple Choice, Matching, Fingerspelling, Memory Challenge, Conversation Grammar, and Visual Quiz.
- **Gamification & Spaced Repetition:** Calendar-day streak tracking with streak freezes, non-farming XP progression, badges, daily/weekly challenges, and an SM-2 spaced-repetition scheduler.
- **Practice Studio (Guided Self-Check Mirror):** Live browser webcam mirror (`getUserMedia`) paired with target handshape SVG guides and a 5-parameter ASL self-check rubric. *(Explicitly operates in Guided Self-Check Mode—automated AI sign recognition is not active in this release.)*
- **Accessibility First:** Light/Dark themes, High-Contrast mode, text scaling (`100%` / `115%` / `125%`), Reduced Motion support, keyboard navigation, and zero audio-only instructions.
- **Optional Firebase Cloud Sync:** Link a Google account via Firebase Authentication and Firestore to migrate guest progress across devices and unlock authenticated community features.

## Running Locally

Signova works **out of the box in Guest Mode** with zero API keys required.

```bash
# 1. Install dependencies
npm install

# 2. Start the development server on http://localhost:3000
npm run dev
```

### Build & Typecheck

```bash
npm run lint
npm run build
```

## Optional Firebase Setup (Cloud Sync & Community)

If you want to enable Google Sign-In, cross-device Firestore sync, and authenticated community posts with your own Firebase project:

1. Create a Firebase project in the [Firebase Console](https://console.firebase.google.com/).
2. Enable **Authentication → Google Sign-In** and **Cloud Firestore**.
3. Copy `.env.example` to `.env` and fill in your `VITE_FIREBASE_*` project values:

```bash
cp .env.example .env
```

4. Deploy the included `firestore.rules` (and review `firebase-blueprint.json`) to your Firebase project:

```bash
firebase deploy --only firestore:rules
```

5. Lint the security rules anytime with:

```bash
npx eslint firestore.rules
```

## Contributing & Authenticity

ASL is an independent natural language with its own grammar and non-manual markers. Contributions that expand lessons or future national sign languages (BSL, ISL, Auslan) should follow verified linguistic references and never fabricate signs.

## License

Released under the [MIT License](./LICENSE).
