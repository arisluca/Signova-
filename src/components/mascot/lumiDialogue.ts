import type { LearnerProfile, LearnerProgress, LumiMood } from '@/src/types/signova';
import { getLocalDateKey, getYesterdayDateKey } from '@/src/utils/gamificationEngine';

export interface LumiMessage {
  mood: LumiMood;
  headline: string;
  body: string;
}

export function getLumiHomeDialogue(
  profile: LearnerProfile,
  progress: LearnerProgress
): LumiMessage {
  const today = getLocalDateKey();
  const yesterday = getYesterdayDateKey(today);
  const dailyGoalMet = progress.todayMinutes >= profile.dailyGoalMinutes;

  if (progress.completedLessonIds.length === 0) {
    return {
      mood: 'happy',
      headline: 'Hey! Ready to learn something new?',
      body: 'Start with Lesson 1 to meet the first handshapes of American Sign Language.',
    };
  }

  if (dailyGoalMet && progress.currentStreak >= 7) {
    return {
      mood: 'proud',
      headline: `Your ${progress.currentStreak}-day streak is incredible!`,
      body: 'You hit today’s goal and your hands are building real muscle memory.',
    };
  }

  if (dailyGoalMet) {
    return {
      mood: 'excited',
      headline: 'Daily goal complete!',
      body: 'You’re doing amazing. Keep going or try a quick mirror practice session.',
    };
  }

  if (progress.lastPracticeDate && progress.lastPracticeDate !== today && progress.lastPracticeDate !== yesterday) {
    return {
      mood: 'sleepy',
      headline: 'Welcome back whenever you’re ready.',
      body: 'No pressure—even three minutes of signing today keeps your connection alive.',
    };
  }

  if (progress.currentStreak >= 3 && progress.todayMinutes === 0) {
    return {
      mood: 'gentle_disappointed',
      headline: 'One quick session keeps your rhythm going!',
      body: `You have a ${progress.currentStreak}-day streak waiting—let’s learn one more sign today.`,
    };
  }

  if (progress.currentStreak >= 2) {
    return {
      mood: 'proud',
      headline: 'Your hands are becoming fluent!',
      body: `${progress.currentStreak} days in a row. Jump into your next lesson whenever you’re set.`,
    };
  }

  return {
    mood: 'happy',
    headline: 'Come on! Let’s learn one more sign today.',
    body: `${Math.max(0, profile.dailyGoalMinutes - progress.todayMinutes)} minutes left to reach your ${profile.dailyGoalMinutes}-minute goal.`,
  };
}

export function getLumiLessonDialogue(event: {
  type: 'correct' | 'incorrect' | 'complete' | 'review';
  streak?: number;
  xpEarned?: number;
  isFirstCompletion?: boolean;
}): LumiMessage {
  switch (event.type) {
    case 'correct':
      return {
        mood: 'happy',
        headline: 'Spot on!',
        body: 'Notice how handshape and palm orientation work together clearly.',
      };
    case 'incorrect':
      return {
        mood: 'encouraging',
        headline: 'Good effort—let’s look closely.',
        body: 'Every mistake helps train your visual memory. You’ll see this sign again soon!',
      };
    case 'review':
      return {
        mood: 'proud',
        headline: 'Memory check complete!',
        body: 'Reviewing signs you already learned locks them in for real conversations.',
      };
    case 'complete':
      if (event.streak && event.streak >= 5) {
        return {
          mood: 'celebratory',
          headline: `AMAZING WORK! ${event.streak}-day streak!`,
          body: event.isFirstCompletion
            ? `You earned ${event.xpEarned ?? 0} XP and strengthened your ASL fluency.`
            : 'Practice review complete—your retention is getting sharper every day.',
        };
      }
      return {
        mood: 'celebratory',
        headline: 'AMAZING WORK!',
        body: event.isFirstCompletion
          ? `You earned ${event.xpEarned ?? 0} XP! Your hands are becoming fluent.`
          : 'Great review session! Your spaced-repetition memory just leveled up.',
      };
  }
}
