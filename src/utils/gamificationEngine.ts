import type {
  DailyActivityLog,
  LearnerProfile,
  LearnerProgress,
  Lesson,
  SignMasteryRecord,
} from '@/src/types/signova';

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getYesterdayDateKey(todayKey: string = getLocalDateKey()): string {
  const [y, m, d] = todayKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() - 1);
  return getLocalDateKey(dt);
}

export function getDaysBetween(dateKeyA: string, dateKeyB: string): number {
  const [y1, m1, d1] = dateKeyA.split('-').map(Number);
  const [y2, m2, d2] = dateKeyB.split('-').map(Number);
  const a = new Date(y1, m1 - 1, d1).getTime();
  const b = new Date(y2, m2 - 1, d2).getTime();
  return Math.round((b - a) / (1000 * 60 * 60 * 24));
}

export function getWeekKey(date: Date = new Date()): string {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = copy.getDay();
  const diff = copy.getDate() - day + (day === 0 ? -6 : 1);
  copy.setDate(diff);
  return getLocalDateKey(copy);
}

export function buildLast7DaysActivity(existing: DailyActivityLog[]): DailyActivityLog[] {
  const byDate = new Map(existing.map((entry) => [entry.date, entry]));
  const result: DailyActivityLog[] = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const key = getLocalDateKey(d);
    result.push(
      byDate.get(key) ?? {
        date: key,
        xp: 0,
        minutes: 0,
        lessonsCompleted: 0,
      }
    );
  }
  return result;
}

export function calculateLevel(totalXp: number): number {
  return Math.max(1, Math.floor(Math.sqrt(Math.max(0, totalXp) / 50)) + 1);
}

export function xpForLevel(level: number): number {
  if (level <= 1) return 0;
  return (level - 1) * (level - 1) * 50;
}

export function getLevelProgress(totalXp: number): {
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
  percent: number;
} {
  const level = calculateLevel(totalXp);
  const start = xpForLevel(level);
  const next = xpForLevel(level + 1);
  const span = Math.max(1, next - start);
  const pct = Math.min(100, Math.max(0, Math.round(((totalXp - start) / span) * 100)));
  return {
    level,
    currentLevelXp: totalXp - start,
    nextLevelXp: next - start,
    percent: pct,
  };
}

/**
 * Normalizes daily counters and evaluates streak freezes cleanly on app load.
 * Never punishes learners harshly; uses a freeze if exactly 1 full day was missed.
 */
export function normalizeProgressForToday(progress: LearnerProgress): LearnerProgress {
  const today = getLocalDateKey();
  const currentWeek = getWeekKey();

  let updated = {
    ...progress,
    weeklyActivity: buildLast7DaysActivity(progress.weeklyActivity),
  };

  if (updated.todayDate !== today) {
    updated.todayDate = today;
    updated.todayMinutes = 0;
    updated.todayXp = 0;
    // Gently restore hearts on a new calendar day
    updated.hearts = updated.maxHearts;
  }

  if (updated.weeklyChallengeWeekKey !== currentWeek) {
    updated.weeklyChallengeWeekKey = currentWeek;
    updated.weeklyLessonsCompleted = 0;
  }

  if (updated.lastPracticeDate && updated.currentStreak > 0) {
    const gap = getDaysBetween(updated.lastPracticeDate, today);
    if (gap === 2 && updated.streakFreezes > 0) {
      // Automatically protect streak if 1 day missed and learner has a freeze
      const yesterday = getYesterdayDateKey(today);
      updated = {
        ...updated,
        streakFreezes: updated.streakFreezes - 1,
        lastPracticeDate: yesterday,
      };
    } else if (gap > 2 || (gap === 2 && updated.streakFreezes === 0)) {
      updated = {
        ...updated,
        currentStreak: 0,
      };
    }
  }

  return updated;
}

/**
 * Updates streak when a learner finishes any lesson or practice session today.
 */
export function applyDailyStreakUpdate(progress: LearnerProgress): {
  nextStreak: number;
  longestStreak: number;
  streakFreezes: number;
  streakIncremented: boolean;
} {
  const today = getLocalDateKey();
  const yesterday = getYesterdayDateKey(today);

  if (progress.lastPracticeDate === today) {
    return {
      nextStreak: Math.max(1, progress.currentStreak),
      longestStreak: Math.max(progress.longestStreak, Math.max(1, progress.currentStreak)),
      streakFreezes: progress.streakFreezes,
      streakIncremented: false,
    };
  }

  let nextStreak = 1;
  let freezes = progress.streakFreezes;

  if (progress.lastPracticeDate === yesterday) {
    nextStreak = progress.currentStreak + 1;
  } else if (progress.lastPracticeDate) {
    const gap = getDaysBetween(progress.lastPracticeDate, today);
    if (gap === 2 && freezes > 0) {
      freezes -= 1;
      nextStreak = progress.currentStreak + 1;
    }
  }

  // Earn a streak freeze every 7-day milestone (capped at 3)
  if (nextStreak > 0 && nextStreak % 7 === 0 && freezes < 3) {
    freezes += 1;
  }

  return {
    nextStreak,
    longestStreak: Math.max(progress.longestStreak, nextStreak),
    streakFreezes: freezes,
    streakIncremented: true,
  };
}

/**
 * SM-2 inspired spaced repetition update for an individual ASL sign.
 */
export function updateSignMastery(
  existing: SignMasteryRecord | undefined,
  signId: string,
  isCorrect: boolean,
  nowMs: number = Date.now()
): SignMasteryRecord {
  const prev: SignMasteryRecord = existing ?? {
    signId,
    repetitions: 0,
    easeFactor: 2.5,
    intervalDays: 0,
    nextReviewAt: nowMs,
    correctCount: 0,
    attemptCount: 0,
    lastPracticedAt: nowMs,
  };

  const quality = isCorrect ? 4 : 1;
  const nextEase = Math.max(
    1.3,
    prev.easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
  );

  let nextReps = prev.repetitions;
  let nextInterval = prev.intervalDays;

  if (isCorrect) {
    if (prev.repetitions === 0) {
      nextInterval = 1;
    } else if (prev.repetitions === 1) {
      nextInterval = 3;
    } else {
      nextInterval = Math.round(prev.intervalDays * nextEase);
    }
    nextReps += 1;
  } else {
    nextReps = 0;
    nextInterval = 1;
  }

  return {
    signId,
    repetitions: nextReps,
    easeFactor: Number(nextEase.toFixed(2)),
    intervalDays: nextInterval,
    nextReviewAt: nowMs + nextInterval * 24 * 60 * 60 * 1000,
    correctCount: prev.correctCount + (isCorrect ? 1 : 0),
    attemptCount: prev.attemptCount + 1,
    lastPracticedAt: nowMs,
  };
}

export function getDueSignIds(
  signMastery: Record<string, SignMasteryRecord>,
  nowMs: number = Date.now()
): string[] {
  return Object.values(signMastery)
    .filter((rec) => rec.nextReviewAt <= nowMs)
    .sort((a, b) => a.nextReviewAt - b.nextReviewAt)
    .map((rec) => rec.signId);
}

export function evaluateUnlockedBadges(
  progress: LearnerProgress,
  profile: LearnerProfile
): string[] {
  const unlocked = new Set(progress.unlockedBadgeIds);

  if (progress.completedLessonIds.length >= 1) unlocked.add('first_sign');
  if (progress.completedLessonIds.length >= 3) unlocked.add('alphabet_explorer');
  if (progress.completedLessonIds.length >= 6) unlocked.add('conversation_starter');
  if (progress.completedLessonIds.length >= 10) unlocked.add('curriculum_climber');
  if (progress.currentStreak >= 3 || progress.longestStreak >= 3) unlocked.add('three_day_spark');
  if (progress.currentStreak >= 7 || progress.longestStreak >= 7) unlocked.add('seven_day_flame');
  if (progress.totalXp >= 250) unlocked.add('xp_250');
  if (progress.selfCheckSessions.length >= 1) unlocked.add('mirror_starter');
  if (progress.todayMinutes >= profile.dailyGoalMinutes) unlocked.add('daily_goal_keeper');
  if (Object.keys(progress.signMastery).length >= 15) unlocked.add('sign_collector');

  return Array.from(unlocked);
}

export interface LessonCompletionOutcome {
  updatedProgress: LearnerProgress;
  xpEarned: number;
  isFirstCompletion: boolean;
  streakIncremented: boolean;
  newlyUnlockedBadges: string[];
}

/**
 * Computes lesson completion cleanly:
 * - First-time completion awards full lesson XP + accuracy bonus.
 * - Reopening/refreshing an already completed lesson runs as Practice Review (0 duplicate lesson XP)
 *   to prevent XP farming while still updating SRS mastery, minutes, and streak if first activity today.
 */
export function applyLessonCompletion(
  currentProgress: LearnerProgress,
  profile: LearnerProfile,
  lesson: Lesson,
  stats: {
    accuracy: number;
    totalQuestions: number;
    correctQuestions: number;
    perSignResults: { signId: string; isCorrect: boolean }[];
  }
): LessonCompletionOutcome {
  const normalized = normalizeProgressForToday(currentProgress);
  const today = getLocalDateKey();
  const isFirstCompletion = !normalized.completedLessonIds.includes(lesson.id);

  // Prevent XP farming on already-completed lessons
  const accuracyBonus = stats.accuracy >= 90 ? 10 : stats.accuracy >= 75 ? 5 : 0;
  const xpEarned = isFirstCompletion ? lesson.xpReward + accuracyBonus : 0;

  const streakResult = applyDailyStreakUpdate(normalized);
  const nextCompletedIds = isFirstCompletion
    ? [...normalized.completedLessonIds, lesson.id]
    : normalized.completedLessonIds;

  // Update SRS mastery for practiced signs
  const nextMastery = { ...normalized.signMastery };
  const nowMs = Date.now();
  for (const res of stats.perSignResults) {
    nextMastery[res.signId] = updateSignMastery(
      nextMastery[res.signId],
      res.signId,
      res.isCorrect,
      nowMs
    );
  }

  const nextWeeklyActivity = normalized.weeklyActivity.map((day) =>
    day.date === today
      ? {
          ...day,
          xp: day.xp + xpEarned,
          minutes: day.minutes + lesson.durationMinutes,
          lessonsCompleted: day.lessonsCompleted + 1,
        }
      : day
  );

  const dailyChallengeDone =
    normalized.dailyChallengeCompletedDate === today ||
    (stats.accuracy >= 80 && normalized.todayMinutes + lesson.durationMinutes >= 5);

  const intermediateProgress: LearnerProgress = {
    ...normalized,
    totalXp: normalized.totalXp + xpEarned,
    currentStreak: streakResult.nextStreak,
    longestStreak: streakResult.longestStreak,
    lastPracticeDate: today,
    streakFreezes: streakResult.streakFreezes,
    hearts: normalized.maxHearts,
    todayMinutes: normalized.todayMinutes + lesson.durationMinutes,
    todayXp: normalized.todayXp + xpEarned,
    totalMinutes: normalized.totalMinutes + lesson.durationMinutes,
    totalAnswers: normalized.totalAnswers + stats.totalQuestions,
    correctAnswers: normalized.correctAnswers + stats.correctQuestions,
    completedLessonIds: nextCompletedIds,
    weeklyActivity: nextWeeklyActivity,
    signMastery: nextMastery,
    lessonHistory: [
      {
        lessonId: lesson.id,
        lessonTitle: lesson.title,
        completedAt: new Date().toISOString(),
        accuracy: stats.accuracy,
        xpEarned,
        wasReview: !isFirstCompletion,
      },
      ...normalized.lessonHistory.slice(0, 29),
    ],
    dailyChallengeCompletedDate: dailyChallengeDone ? today : normalized.dailyChallengeCompletedDate,
    weeklyLessonsCompleted: normalized.weeklyLessonsCompleted + 1,
  };

  const allBadges = evaluateUnlockedBadges(intermediateProgress, profile);
  const newlyUnlockedBadges = allBadges.filter(
    (b) => !normalized.unlockedBadgeIds.includes(b)
  );

  return {
    updatedProgress: {
      ...intermediateProgress,
      unlockedBadgeIds: allBadges,
    },
    xpEarned,
    isFirstCompletion,
    streakIncremented: streakResult.streakIncremented,
    newlyUnlockedBadges,
  };
}
