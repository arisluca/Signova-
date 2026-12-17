import type {
  LearnerProfile,
  LearnerProgress,
  SignMasteryRecord,
  SignovaAppState,
} from '@/src/types/signova';
import {
  buildLast7DaysActivity,
  getLocalDateKey,
  getWeekKey,
  normalizeProgressForToday,
} from '@/src/utils/gamificationEngine';

const STORAGE_KEY = 'signova_app_state_v1';

export function createDefaultProfile(): LearnerProfile {
  const now = new Date().toISOString();
  return {
    schemaVersion: 1,
    uid: null,
    displayName: 'Signova Learner',
    email: null,
    avatarColor: '#059669',
    motivation: null,
    experienceLevel: null,
    dailyGoalMinutes: 10,
    activeLanguageId: 'asl',
    onboardingComplete: false,
    accessibility: {
      theme: 'light',
      highContrast: false,
      textScale: 1,
      reducedMotion: false,
      alwaysShowCaptions: true,
    },
    notifications: {
      enabled: false,
      reminderTime: '19:00',
      dailyGoalNudge: true,
      permissionStatus:
        typeof window !== 'undefined' && 'Notification' in window
          ? Notification.permission
          : 'unsupported',
    },
    privacy: {
      showOnLeaderboard: false,
      shareMilestones: false,
    },
    createdAt: now,
    updatedAt: now,
  };
}

export function createDefaultProgress(): LearnerProgress {
  const today = getLocalDateKey();
  return {
    totalXp: 0,
    currentStreak: 0,
    longestStreak: 0,
    lastPracticeDate: null,
    streakFreezes: 1,
    hearts: 5,
    maxHearts: 5,
    todayDate: today,
    todayMinutes: 0,
    todayXp: 0,
    totalMinutes: 0,
    totalAnswers: 0,
    correctAnswers: 0,
    completedLessonIds: [],
    unlockedBadgeIds: [],
    weeklyActivity: buildLast7DaysActivity([]),
    signMastery: {},
    selfCheckSessions: [],
    lessonHistory: [],
    dailyChallengeCompletedDate: null,
    weeklyLessonsCompleted: 0,
    weeklyChallengeWeekKey: getWeekKey(),
    migratedFromGuestAt: null,
  };
}

export function createDefaultAppState(): SignovaAppState {
  return {
    profile: createDefaultProfile(),
    progress: createDefaultProgress(),
    joinedGroupIds: ['grp-asl-beginners'],
    kudoedPostIds: [],
  };
}

export function loadLocalAppState(): SignovaAppState {
  if (typeof window === 'undefined') return createDefaultAppState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultAppState();
    const parsed = JSON.parse(raw) as Partial<SignovaAppState>;
    const defaults = createDefaultAppState();
    const profile: LearnerProfile = {
      ...defaults.profile,
      ...parsed.profile,
      accessibility: {
        ...defaults.profile.accessibility,
        ...(parsed.profile?.accessibility ?? {}),
      },
      notifications: {
        ...defaults.profile.notifications,
        ...(parsed.profile?.notifications ?? {}),
      },
      privacy: {
        ...defaults.profile.privacy,
        ...(parsed.profile?.privacy ?? {}),
      },
    };
    const progress = normalizeProgressForToday({
      ...defaults.progress,
      ...(parsed.progress ?? {}),
    });

    return {
      profile,
      progress,
      joinedGroupIds: Array.isArray(parsed.joinedGroupIds)
        ? parsed.joinedGroupIds
        : defaults.joinedGroupIds,
      kudoedPostIds: Array.isArray(parsed.kudoedPostIds)
        ? parsed.kudoedPostIds
        : defaults.kudoedPostIds,
    };
  } catch {
    return createDefaultAppState();
  }
}

export function saveLocalAppState(state: SignovaAppState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearLocalAppState(): SignovaAppState {
  const fresh = createDefaultAppState();
  saveLocalAppState(fresh);
  return fresh;
}

/**
 * Deterministic, idempotent merge when linking a Guest local profile to a Firebase account.
 * Preserves the union of completed lessons, badges, highest mastery per sign, and best streaks.
 */
export function mergeGuestAndCloudState(
  guest: SignovaAppState,
  cloud: SignovaAppState | null,
  uid: string,
  email: string | null,
  displayName: string | null
): SignovaAppState {
  const nowIso = new Date().toISOString();

  if (!cloud) {
    return {
      ...guest,
      profile: {
        ...guest.profile,
        uid,
        email,
        displayName:
          guest.profile.displayName !== 'Signova Learner'
            ? guest.profile.displayName
            : displayName || 'Signova Learner',
        updatedAt: nowIso,
      },
      progress: {
        ...guest.progress,
        migratedFromGuestAt: nowIso,
      },
    };
  }

  const mergedLessons = Array.from(
    new Set([...cloud.progress.completedLessonIds, ...guest.progress.completedLessonIds])
  );
  const mergedBadges = Array.from(
    new Set([...cloud.progress.unlockedBadgeIds, ...guest.progress.unlockedBadgeIds])
  );

  const mergedMastery: Record<string, SignMasteryRecord> = { ...cloud.progress.signMastery };
  for (const [signId, localRec] of Object.entries(guest.progress.signMastery)) {
    const existing = mergedMastery[signId];
    if (!existing || localRec.attemptCount > existing.attemptCount) {
      mergedMastery[signId] = localRec;
    }
  }

  const useGuestXp =
    !guest.progress.migratedFromGuestAt &&
    guest.progress.totalXp > cloud.progress.totalXp;

  const mergedProgress = normalizeProgressForToday({
    ...cloud.progress,
    totalXp: useGuestXp
      ? guest.progress.totalXp
      : Math.max(cloud.progress.totalXp, guest.progress.totalXp),
    currentStreak: Math.max(cloud.progress.currentStreak, guest.progress.currentStreak),
    longestStreak: Math.max(cloud.progress.longestStreak, guest.progress.longestStreak),
    streakFreezes: Math.max(cloud.progress.streakFreezes, guest.progress.streakFreezes),
    totalMinutes: Math.max(cloud.progress.totalMinutes, guest.progress.totalMinutes),
    todayMinutes: Math.max(cloud.progress.todayMinutes, guest.progress.todayMinutes),
    todayXp: Math.max(cloud.progress.todayXp, guest.progress.todayXp),
    totalAnswers: Math.max(cloud.progress.totalAnswers, guest.progress.totalAnswers),
    correctAnswers: Math.max(cloud.progress.correctAnswers, guest.progress.correctAnswers),
    completedLessonIds: mergedLessons,
    unlockedBadgeIds: mergedBadges,
    signMastery: mergedMastery,
    selfCheckSessions: [
      ...guest.progress.selfCheckSessions,
      ...cloud.progress.selfCheckSessions,
    ].slice(0, 30),
    lessonHistory: [...guest.progress.lessonHistory, ...cloud.progress.lessonHistory]
      .sort((a, b) => b.completedAt.localeCompare(a.completedAt))
      .slice(0, 30),
    migratedFromGuestAt: cloud.progress.migratedFromGuestAt ?? nowIso,
  });

  return {
    profile: {
      ...cloud.profile,
      uid,
      email,
      displayName: cloud.profile.displayName || displayName || guest.profile.displayName,
      onboardingComplete: cloud.profile.onboardingComplete || guest.profile.onboardingComplete,
      updatedAt: nowIso,
    },
    progress: mergedProgress,
    joinedGroupIds: Array.from(new Set([...cloud.joinedGroupIds, ...guest.joinedGroupIds])),
    kudoedPostIds: Array.from(new Set([...cloud.kudoedPostIds, ...guest.kudoedPostIds])),
  };
}
