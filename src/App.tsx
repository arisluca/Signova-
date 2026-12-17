import { useEffect, useRef, useState } from 'react';
import { ErrorBoundary } from '@/src/components/ErrorBoundary';
import { AppShell } from '@/src/components/layout/AppShell';
import { LessonPlayer } from '@/src/components/lesson/LessonPlayer';
import { OnboardingFlow } from '@/src/components/onboarding/OnboardingFlow';
import { CommunityView } from '@/src/components/views/CommunityView';
import { HomeDashboard } from '@/src/components/views/HomeDashboard';
import { LearnView } from '@/src/components/views/LearnView';
import { PracticeStudio } from '@/src/components/views/PracticeStudio';
import { ProfileView } from '@/src/components/views/ProfileView';
import {
  isFirebaseConfigured,
  loadCloudAppState,
  saveCloudAppState,
  signInWithGoogle,
  signOutAccount,
  subscribeToAuth,
} from '@/src/services/firebaseService';
import type {
  AccessibilitySettings,
  DailyGoalMinutes,
  ExperienceLevel,
  Lesson,
  MotivationOption,
  NavTab,
  NotificationSettings,
  PrivacySettings,
  SelfCheckSession,
  SignovaAppState,
} from '@/src/types/signova';
import {
  applyDailyStreakUpdate,
  applyLessonCompletion,
  evaluateUnlockedBadges,
  getLocalDateKey,
  updateSignMastery,
} from '@/src/utils/gamificationEngine';
import {
  clearLocalAppState,
  loadLocalAppState,
  mergeGuestAndCloudState,
  saveLocalAppState,
} from '@/src/utils/localPersistence';

export default function App() {
  const [appState, setAppState] = useState<SignovaAppState>(() => loadLocalAppState());
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [syncStatus, setSyncStatus] = useState<
    'guest_local' | 'syncing' | 'cloud_synced' | 'error'
  >('guest_local');
  const [syncError, setSyncError] = useState<string | null>(null);
  const [reminderBanner, setReminderBanner] = useState<string | null>(null);

  const latestStateRef = useRef(appState);
  latestStateRef.current = appState;

  // Apply Accessibility & Theme classes to <html>
  useEffect(() => {
    const root = document.documentElement;
    const { theme, highContrast, textScale, reducedMotion } = appState.profile.accessibility;

    root.classList.toggle('dark', theme === 'dark');
    root.classList.toggle('high-contrast', highContrast);
    root.classList.toggle('reduced-motion', reducedMotion);
    root.style.setProperty('--signova-text-scale', String(textScale));
  }, [appState.profile.accessibility]);

  // Persist locally on every state update
  useEffect(() => {
    saveLocalAppState(appState);
  }, [appState]);

  // Debounced cloud sync when signed in
  useEffect(() => {
    const uid = appState.profile.uid;
    if (!isFirebaseConfigured || !uid) {
      setSyncStatus('guest_local');
      return;
    }

    const timer = window.setTimeout(() => {
      setSyncStatus('syncing');
      void saveCloudAppState(uid, latestStateRef.current)
        .then(() => {
          setSyncStatus('cloud_synced');
          setSyncError(null);
        })
        .catch(() => {
          setSyncStatus('error');
          setSyncError('Cloud sync paused—changes remain safely saved locally.');
        });
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [appState]);

  // Subscribe to Firebase Auth & perform Guest -> Cloud migration on login
  useEffect(() => {
    if (!isFirebaseConfigured) return;

    const unsubscribe = subscribeToAuth((user) => {
      if (!user) {
        setAppState((prev) => {
          if (!prev.profile.uid) return prev;
          return {
            ...prev,
            profile: { ...prev.profile, uid: null, email: null },
          };
        });
        setSyncStatus('guest_local');
        return;
      }

      setSyncStatus('syncing');
      void (async () => {
        try {
          const cloud = await loadCloudAppState(user.uid);
          const merged = mergeGuestAndCloudState(
            latestStateRef.current,
            cloud,
            user.uid,
            user.email ?? null,
            user.displayName ?? null
          );
          setAppState(merged);
          await saveCloudAppState(user.uid, merged);
          setSyncStatus('cloud_synced');
          setSyncError(null);
        } catch {
          setSyncStatus('error');
          setSyncError('Signed in, but cloud sync hit a permissions or network issue.');
        }
      })();
    });

    return unsubscribe;
  }, []);

  // Gentle contextual daily goal reminder check
  useEffect(() => {
    const { notifications, dailyGoalMinutes, onboardingComplete } = appState.profile;
    if (!onboardingComplete || !notifications.dailyGoalNudge) return;
    const remaining = dailyGoalMinutes - appState.progress.todayMinutes;
    if (remaining > 0 && appState.progress.completedLessonIds.length > 0) {
      const now = new Date();
      const [remH, remM] = notifications.reminderTime.split(':').map(Number);
      if (
        Number.isFinite(remH) &&
        Number.isFinite(remM) &&
        (now.getHours() > remH || (now.getHours() === remH && now.getMinutes() >= remM))
      ) {
        setReminderBanner(
          `One more lesson to complete your ${dailyGoalMinutes}-minute daily ASL goal!`
        );
      }
    }
  }, [appState.profile, appState.progress.todayMinutes, appState.progress.completedLessonIds.length]);

  const handleCompleteOnboarding = (answers: {
    displayName: string;
    motivation: MotivationOption | null;
    experienceLevel: ExperienceLevel | null;
    dailyGoalMinutes: DailyGoalMinutes;
  }) => {
    setAppState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        displayName: answers.displayName,
        motivation: answers.motivation,
        experienceLevel: answers.experienceLevel,
        dailyGoalMinutes: answers.dailyGoalMinutes,
        onboardingComplete: true,
        updatedAt: new Date().toISOString(),
      },
    }));
  };

  const handleCompleteLesson = (
    lesson: Lesson,
    stats: {
      accuracy: number;
      totalQuestions: number;
      correctQuestions: number;
      perSignResults: { signId: string; isCorrect: boolean }[];
    }
  ) => {
    const outcome = applyLessonCompletion(
      latestStateRef.current.progress,
      latestStateRef.current.profile,
      lesson,
      stats
    );

    setAppState((prev) => ({
      ...prev,
      progress: outcome.updatedProgress,
    }));

    return outcome;
  };

  const handleLogSelfCheck = (session: SelfCheckSession) => {
    setAppState((prev) => {
      const today = getLocalDateKey();
      const streakRes = applyDailyStreakUpdate(prev.progress);
      const nextWeekly = prev.progress.weeklyActivity.map((day) =>
        day.date === today ? { ...day, minutes: day.minutes + 2 } : day
      );
      const nextProgress = {
        ...prev.progress,
        currentStreak: streakRes.nextStreak,
        longestStreak: streakRes.longestStreak,
        lastPracticeDate: today,
        streakFreezes: streakRes.streakFreezes,
        todayMinutes: prev.progress.todayMinutes + 2,
        totalMinutes: prev.progress.totalMinutes + 2,
        weeklyActivity: nextWeekly,
        selfCheckSessions: [session, ...prev.progress.selfCheckSessions].slice(0, 30),
      };
      const unlockedBadgeIds = evaluateUnlockedBadges(nextProgress, prev.profile);
      return {
        ...prev,
        progress: { ...nextProgress, unlockedBadgeIds },
      };
    });
  };

  const handleRecordSrsAnswer = (signId: string, isCorrect: boolean) => {
    setAppState((prev) => {
      const updated = updateSignMastery(prev.progress.signMastery[signId], signId, isCorrect);
      return {
        ...prev,
        progress: {
          ...prev.progress,
          signMastery: {
            ...prev.progress.signMastery,
            [signId]: updated,
          },
        },
      };
    });
  };

  const handleUpdateAccessibility = (patch: Partial<AccessibilitySettings>) => {
    setAppState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        accessibility: { ...prev.profile.accessibility, ...patch },
        updatedAt: new Date().toISOString(),
      },
    }));
  };

  const handleUpdateNotifications = (patch: Partial<NotificationSettings>) => {
    setAppState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        notifications: { ...prev.profile.notifications, ...patch },
        updatedAt: new Date().toISOString(),
      },
    }));
  };

  const handleUpdatePrivacy = (patch: Partial<PrivacySettings>) => {
    setAppState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        privacy: { ...prev.profile.privacy, ...patch },
        updatedAt: new Date().toISOString(),
      },
    }));
  };

  const handleSignInGoogle = async () => {
    setSyncError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setSyncError(
        err instanceof Error ? err.message : 'Google Sign-In was cancelled or failed.'
      );
    }
  };

  const handleSignOut = async () => {
    await signOutAccount();
    setAppState((prev) => ({
      ...prev,
      profile: { ...prev.profile, uid: null, email: null },
    }));
  };

  const handleResetProgress = () => {
    const fresh = clearLocalAppState();
    setAppState(fresh);
    setActiveLesson(null);
    setActiveTab('home');
  };

  if (!appState.profile.onboardingComplete) {
    return (
      <ErrorBoundary>
        <OnboardingFlow onComplete={handleCompleteOnboarding} />
      </ErrorBoundary>
    );
  }

  if (activeLesson) {
    return (
      <ErrorBoundary>
        <LessonPlayer
          lesson={activeLesson}
          isAlreadyCompleted={appState.progress.completedLessonIds.includes(activeLesson.id)}
          initialHearts={appState.progress.hearts}
          maxHearts={appState.progress.maxHearts}
          currentStreak={appState.progress.currentStreak}
          onExit={() => setActiveLesson(null)}
          onComplete={(stats) => handleCompleteLesson(activeLesson, stats)}
          onGoToPractice={() => {
            setActiveLesson(null);
            setActiveTab('practice');
          }}
        />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <AppShell
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        theme={appState.profile.accessibility.theme}
        onToggleTheme={() =>
          handleUpdateAccessibility({
            theme: appState.profile.accessibility.theme === 'light' ? 'dark' : 'light',
          })
        }
        reminderBanner={reminderBanner}
        onDismissReminder={() => setReminderBanner(null)}
      >
        {activeTab === 'home' && (
          <HomeDashboard
            profile={appState.profile}
            progress={appState.progress}
            onStartLesson={(lesson) => setActiveLesson(lesson)}
            onOpenLearn={() => setActiveTab('learn')}
            onOpenPractice={() => setActiveTab('practice')}
          />
        )}

        {activeTab === 'learn' && (
          <LearnView
            activeLanguageId={appState.profile.activeLanguageId}
            completedLessonIds={appState.progress.completedLessonIds}
            onStartLesson={(lesson) => setActiveLesson(lesson)}
          />
        )}

        {activeTab === 'practice' && (
          <PracticeStudio
            progress={appState.progress}
            onLogSelfCheck={handleLogSelfCheck}
            onRecordSrsAnswer={handleRecordSrsAnswer}
          />
        )}

        {activeTab === 'community' && (
          <CommunityView
            profile={appState.profile}
            progress={appState.progress}
            joinedGroupIds={appState.joinedGroupIds}
            kudoedPostIds={appState.kudoedPostIds}
            firebaseConfigured={isFirebaseConfigured}
            onToggleJoinGroup={(groupId) =>
              setAppState((prev) => ({
                ...prev,
                joinedGroupIds: prev.joinedGroupIds.includes(groupId)
                  ? prev.joinedGroupIds.filter((id) => id !== groupId)
                  : [...prev.joinedGroupIds, groupId],
              }))
            }
            onToggleLocalKudo={(postId) =>
              setAppState((prev) => ({
                ...prev,
                kudoedPostIds: prev.kudoedPostIds.includes(postId)
                  ? prev.kudoedPostIds.filter((id) => id !== postId)
                  : [...prev.kudoedPostIds, postId],
              }))
            }
            onToggleLeaderboardOptIn={() =>
              handleUpdatePrivacy({
                showOnLeaderboard: !appState.profile.privacy.showOnLeaderboard,
              })
            }
            onSignInGoogle={handleSignInGoogle}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            profile={appState.profile}
            progress={appState.progress}
            firebaseConfigured={isFirebaseConfigured}
            syncStatus={syncStatus}
            syncError={syncError}
            onUpdateDisplayName={(displayName) =>
              setAppState((prev) => ({
                ...prev,
                profile: { ...prev.profile, displayName, updatedAt: new Date().toISOString() },
              }))
            }
            onUpdateDailyGoal={(dailyGoalMinutes) =>
              setAppState((prev) => ({
                ...prev,
                profile: { ...prev.profile, dailyGoalMinutes, updatedAt: new Date().toISOString() },
              }))
            }
            onUpdateAccessibility={handleUpdateAccessibility}
            onUpdateNotifications={handleUpdateNotifications}
            onUpdatePrivacy={handleUpdatePrivacy}
            onSignInGoogle={handleSignInGoogle}
            onSignOut={handleSignOut}
            onResetProgress={handleResetProgress}
          />
        )}
      </AppShell>
    </ErrorBoundary>
  );
}
