import React, { useState } from 'react';
import {
  Award,
  Bell,
  Cloud,
  CloudOff,
  Eye,
  Flame,
  LogOut,
  Moon,
  RotateCcw,
  Shield,
  Sparkles,
  Sun,
} from 'lucide-react';
import { BADGE_DEFINITIONS } from '@/src/data/gamificationData';
import type {
  AccessibilitySettings,
  DailyGoalMinutes,
  LearnerProfile,
  LearnerProgress,
  NotificationSettings,
  PrivacySettings,
} from '@/src/types/signova';
import { getLevelProgress } from '@/src/utils/gamificationEngine';

interface ProfileViewProps {
  profile: LearnerProfile;
  progress: LearnerProgress;
  firebaseConfigured: boolean;
  syncStatus: 'guest_local' | 'syncing' | 'cloud_synced' | 'error';
  syncError: string | null;
  onUpdateDisplayName: (name: string) => void;
  onUpdateDailyGoal: (minutes: DailyGoalMinutes) => void;
  onUpdateAccessibility: (patch: Partial<AccessibilitySettings>) => void;
  onUpdateNotifications: (patch: Partial<NotificationSettings>) => void;
  onUpdatePrivacy: (patch: Partial<PrivacySettings>) => void;
  onSignInGoogle: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onResetProgress: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  progress,
  firebaseConfigured,
  syncStatus,
  syncError,
  onUpdateDisplayName,
  onUpdateDailyGoal,
  onUpdateAccessibility,
  onUpdateNotifications,
  onUpdatePrivacy,
  onSignInGoogle,
  onSignOut,
  onResetProgress,
}) => {
  const [nameInput, setNameInput] = useState(profile.displayName);
  const [nameSaved, setNameSaved] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [testReminderMsg, setTestReminderMsg] = useState<string | null>(null);

  const levelInfo = getLevelProgress(progress.totalXp);
  const accuracyPct =
    progress.totalAnswers > 0
      ? Math.round((progress.correctAnswers / progress.totalAnswers) * 100)
      : 100;

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameInput.trim().slice(0, 40);
    if (!cleaned) return;
    onUpdateDisplayName(cleaned);
    setNameSaved(true);
    setTimeout(() => setNameSaved(false), 2000);
  };

  const handleRequestNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      onUpdateNotifications({ permissionStatus: 'unsupported', enabled: false });
      setTestReminderMsg('Browser notifications are unavailable here. In-app goal reminders remain active.');
      return;
    }

    const permission = await Notification.requestPermission();
    onUpdateNotifications({
      permissionStatus: permission,
      enabled: permission === 'granted',
    });

    if (permission === 'granted') {
      new Notification('Signova Reminder Active', {
        body: 'Lumi will gently remind you at your chosen daily ASL practice time.',
      });
      setTestReminderMsg('Daily reminder enabled!');
    } else {
      setTestReminderMsg('Permission not granted. In-app visual reminders remain enabled.');
    }
  };

  return (
    <div className="space-y-8">
      {/* Header & Identity */}
      <section className="bg-[var(--signova-card)] border border-[var(--signova-border)] rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center text-white font-display text-2xl font-bold shrink-0"
            style={{ backgroundColor: profile.avatarColor }}
            aria-hidden="true"
          >
            {profile.displayName.slice(0, 1).toUpperCase()}
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold">{profile.displayName}</h1>
            <p className="text-sm text-[var(--signova-muted)] font-mono-num">
              Level {levelInfo.level} · {progress.totalXp} XP · {progress.completedLessonIds.length} lessons completed
            </p>
            <p className="text-xs text-[var(--signova-muted)] mt-1">
              {profile.uid
                ? `Signed in (${profile.email ?? 'Google Account'})`
                : 'Guest Mode (saved locally in this browser)'}
            </p>
          </div>
        </div>

        {/* Account & Firebase Sync Card */}
        <div className="p-4 rounded-2xl bg-[var(--signova-surface)] border border-[var(--signova-border)] max-w-md w-full">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold">
              {profile.uid && syncStatus === 'cloud_synced' ? (
                <>
                  <Cloud className="w-4 h-4 text-[var(--signova-primary)]" />
                  <span>Firebase Cloud Sync Active</span>
                </>
              ) : (
                <>
                  <CloudOff className="w-4 h-4 text-[var(--signova-muted)]" />
                  <span>
                    {firebaseConfigured
                      ? 'Guest Mode (Local Storage)'
                      : 'Guest Mode · Firebase Not Configured'}
                  </span>
                </>
              )}
            </div>
          </div>

          <p className="text-xs text-[var(--signova-muted)] mt-1.5 leading-relaxed">
            {firebaseConfigured
              ? profile.uid
                ? 'Your streaks, XP, and spaced-repetition mastery automatically migrate and sync across devices.'
                : 'Sign in with Google anytime to link your guest progress to Firebase Firestore.'
              : 'Cloud sync is unavailable because Firebase has not been provisioned for this project yet. All learning progress continues saving locally.'}
          </p>

          {syncError && (
            <p className="text-xs text-[var(--signova-coral)] mt-2">{syncError}</p>
          )}

          {firebaseConfigured && (
            <div className="mt-3">
              {profile.uid ? (
                <button
                  type="button"
                  onClick={() => void onSignOut()}
                  className="min-h-[40px] px-4 py-2 rounded-xl border border-[var(--signova-border)] bg-[var(--signova-card)] text-xs font-semibold inline-flex items-center gap-1.5 hover:border-[var(--signova-coral)]"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void onSignInGoogle()}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[var(--signova-primary)] hover:bg-[var(--signova-primary-hover)] text-white text-xs font-semibold inline-flex items-center gap-2"
                >
                  <Cloud className="w-4 h-4" />
                  <span>Sign in with Google & Migrate Progress</span>
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Core Statistics Grid */}
      <section className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-[var(--signova-card)] border border-[var(--signova-border)] rounded-2xl p-4">
          <p className="text-xs text-[var(--signova-muted)]">Total XP</p>
          <p className="font-mono-num text-2xl font-bold mt-1">{progress.totalXp}</p>
        </div>
        <div className="bg-[var(--signova-card)] border border-[var(--signova-border)] rounded-2xl p-4">
          <p className="text-xs text-[var(--signova-muted)]">Current Streak</p>
          <p className="font-mono-num text-2xl font-bold mt-1 flex items-center gap-1.5">
            <Flame className="w-5 h-5 text-[var(--signova-ochre)]" />
            {progress.currentStreak}d
          </p>
        </div>
        <div className="bg-[var(--signova-card)] border border-[var(--signova-border)] rounded-2xl p-4">
          <p className="text-xs text-[var(--signova-muted)]">Longest Streak</p>
          <p className="font-mono-num text-2xl font-bold mt-1">{progress.longestStreak}d</p>
        </div>
        <div className="bg-[var(--signova-card)] border border-[var(--signova-border)] rounded-2xl p-4">
          <p className="text-xs text-[var(--signova-muted)]">Accuracy</p>
          <p className="font-mono-num text-2xl font-bold mt-1">{accuracyPct}%</p>
        </div>
        <div className="bg-[var(--signova-card)] border border-[var(--signova-border)] rounded-2xl p-4 col-span-2 lg:col-span-1">
          <p className="text-xs text-[var(--signova-muted)]">Learning Time</p>
          <p className="font-mono-num text-2xl font-bold mt-1">{progress.totalMinutes}m</p>
        </div>
      </section>

      {/* Achievements & Learning History */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-[var(--signova-card)] border border-[var(--signova-border)] rounded-3xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-bold">Achievements</h2>
            <span className="font-mono-num text-xs text-[var(--signova-muted)]">
              {progress.unlockedBadgeIds.length} / {BADGE_DEFINITIONS.length} unlocked
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {BADGE_DEFINITIONS.map((badge) => {
              const unlocked = progress.unlockedBadgeIds.includes(badge.id);
              return (
                <div
                  key={badge.id}
                  className={`p-3.5 rounded-2xl border flex items-start gap-3 ${
                    unlocked
                      ? 'border-[var(--signova-primary)]/40 bg-[var(--signova-primary)]/8'
                      : 'border-[var(--signova-border)] bg-[var(--signova-surface)] opacity-60'
                  }`}
                >
                  <Award
                    className={`w-5 h-5 mt-0.5 shrink-0 ${
                      unlocked ? 'text-[var(--signova-primary)]' : 'text-[var(--signova-muted)]'
                    }`}
                  />
                  <div>
                    <p className="text-sm font-semibold">{badge.title}</p>
                    <p className="text-xs text-[var(--signova-muted)] mt-0.5">
                      {badge.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 bg-[var(--signova-card)] border border-[var(--signova-border)] rounded-3xl p-6">
          <h2 className="font-display text-lg font-bold mb-4">Recent Learning History</h2>
          {progress.lessonHistory.length === 0 ? (
            <p className="text-sm text-[var(--signova-muted)] py-6">
              Complete your first lesson to start building your learning log.
            </p>
          ) : (
            <div className="divide-y divide-[var(--signova-border)] max-h-[340px] overflow-y-auto">
              {progress.lessonHistory.map((entry, idx) => (
                <div key={`${entry.lessonId}-${idx}`} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold">{entry.lessonTitle}</p>
                    <p className="text-xs text-[var(--signova-muted)] font-mono-num">
                      {new Date(entry.completedAt).toLocaleDateString()} · {entry.accuracy}% accuracy
                      {entry.wasReview ? ' · Review' : ''}
                    </p>
                  </div>
                  <span className="font-mono-num text-xs font-semibold text-[var(--signova-primary)] shrink-0">
                    +{entry.xpEarned} XP
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Settings: Profile, Daily Goal, Notifications, Accessibility */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profile, Daily Goal & Notifications */}
        <div className="bg-[var(--signova-card)] border border-[var(--signova-border)] rounded-3xl p-6 space-y-6">
          <h2 className="font-display text-lg font-bold">Profile & Daily Reminders</h2>

          <form onSubmit={handleSaveName} className="space-y-2">
            <label htmlFor="profile-display-name" className="block text-xs font-semibold text-[var(--signova-muted)]">
              Display Name
            </label>
            <div className="flex gap-2">
              <input
                id="profile-display-name"
                type="text"
                maxLength={40}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-[var(--signova-bg)] border border-[var(--signova-border)] text-sm focus:border-[var(--signova-primary)] focus:outline-none"
              />
              <button
                type="submit"
                className="min-h-[44px] px-4 rounded-xl bg-[var(--signova-primary)] text-white text-xs font-semibold whitespace-nowrap"
              >
                {nameSaved ? 'Saved' : 'Save'}
              </button>
            </div>
          </form>

          <div>
            <p className="text-xs font-semibold text-[var(--signova-muted)] mb-2">Daily Learning Goal</p>
            <div className="grid grid-cols-4 gap-2">
              {([5, 10, 15, 20] as DailyGoalMinutes[]).map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => onUpdateDailyGoal(mins)}
                  className={`min-h-[44px] rounded-xl font-mono-num text-xs font-semibold border transition-colors ${
                    profile.dailyGoalMinutes === mins
                      ? 'border-[var(--signova-primary)] bg-[var(--signova-primary)] text-white'
                      : 'border-[var(--signova-border)] bg-[var(--signova-bg)] hover:border-[var(--signova-primary)]'
                  }`}
                >
                  {mins}m
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-[var(--signova-border)] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-[var(--signova-ochre)]" />
                <span className="text-sm font-semibold">Study Reminders</span>
              </div>
              <button
                type="button"
                onClick={() => void handleRequestNotifications()}
                className="min-h-[40px] px-3.5 rounded-xl border border-[var(--signova-border)] bg-[var(--signova-surface)] text-xs font-semibold"
              >
                {profile.notifications.enabled ? 'Reminders Enabled' : 'Enable Browser Alerts'}
              </button>
            </div>

            <div className="flex items-center justify-between gap-4">
              <label htmlFor="reminder-time" className="text-xs text-[var(--signova-muted)]">
                Preferred reminder time
              </label>
              <input
                id="reminder-time"
                type="time"
                value={profile.notifications.reminderTime}
                onChange={(e) => onUpdateNotifications({ reminderTime: e.target.value })}
                className="min-h-[40px] px-3 rounded-xl bg-[var(--signova-bg)] border border-[var(--signova-border)] font-mono-num text-xs"
              />
            </div>

            {testReminderMsg && (
              <p className="text-xs text-[var(--signova-primary)]">{testReminderMsg}</p>
            )}
          </div>
        </div>

        {/* Accessibility & Privacy */}
        <div className="bg-[var(--signova-card)] border border-[var(--signova-border)] rounded-3xl p-6 space-y-5">
          <div className="flex items-center gap-2">
            <Eye className="w-5 h-5 text-[var(--signova-primary)]" />
            <h2 className="font-display text-lg font-bold">Accessibility & Appearance</h2>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold">Color Theme</p>
              <p className="text-xs text-[var(--signova-muted)]">Warm Linen Light or Obsidian Dark</p>
            </div>
            <button
              type="button"
              onClick={() =>
                onUpdateAccessibility({
                  theme: profile.accessibility.theme === 'light' ? 'dark' : 'light',
                })
              }
              className="min-h-[44px] px-4 rounded-xl border border-[var(--signova-border)] bg-[var(--signova-surface)] text-xs font-semibold inline-flex items-center gap-2"
            >
              {profile.accessibility.theme === 'light' ? (
                <>
                  <Moon className="w-4 h-4" />
                  <span>Switch to Dark</span>
                </>
              ) : (
                <>
                  <Sun className="w-4 h-4" />
                  <span>Switch to Light</span>
                </>
              )}
            </button>
          </div>

          <div>
            <p className="text-sm font-semibold mb-2">Text Size</p>
            <div className="grid grid-cols-3 gap-2">
              {([
                { val: 1, label: 'Standard (100%)' },
                { val: 1.15, label: 'Large (115%)' },
                { val: 1.25, label: 'Extra Large (125%)' },
              ] as const).map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => onUpdateAccessibility({ textScale: opt.val })}
                  className={`min-h-[44px] px-2 rounded-xl text-xs font-semibold border transition-colors ${
                    profile.accessibility.textScale === opt.val
                      ? 'border-[var(--signova-primary)] bg-[var(--signova-primary)] text-white'
                      : 'border-[var(--signova-border)] bg-[var(--signova-bg)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5 pt-2">
            {[
              {
                key: 'highContrast' as const,
                label: 'High-Contrast Mode',
                desc: 'Boosts borders and text contrast beyond WCAG AA.',
                val: profile.accessibility.highContrast,
              },
              {
                key: 'reducedMotion' as const,
                label: 'Reduced Motion',
                desc: 'Pauses mascot and motion-cue animations.',
                val: profile.accessibility.reducedMotion,
              },
              {
                key: 'alwaysShowCaptions' as const,
                label: 'Always Show Visual Captions & Gloss',
                desc: 'Zero audio-only instructions anywhere in Signova.',
                val: profile.accessibility.alwaysShowCaptions,
              },
            ].map((toggle) => (
              <button
                key={toggle.key}
                type="button"
                role="switch"
                aria-checked={toggle.val}
                onClick={() => onUpdateAccessibility({ [toggle.key]: !toggle.val })}
                className="w-full min-h-[54px] p-3 rounded-2xl border border-[var(--signova-border)] bg-[var(--signova-bg)] flex items-center justify-between gap-4 text-left"
              >
                <div>
                  <p className="text-sm font-semibold">{toggle.label}</p>
                  <p className="text-xs text-[var(--signova-muted)]">{toggle.desc}</p>
                </div>
                <span
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
                    toggle.val ? 'bg-[var(--signova-primary)]' : 'bg-[var(--signova-border)]'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                      toggle.val ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </span>
              </button>
            ))}
          </div>

          {/* Privacy & Reset */}
          <div className="pt-4 border-t border-[var(--signova-border)] space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--signova-muted)]">
              <Shield className="w-4 h-4" />
              <span>Community Privacy</span>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={profile.privacy.showOnLeaderboard}
              onClick={() =>
                onUpdatePrivacy({ showOnLeaderboard: !profile.privacy.showOnLeaderboard })
              }
              className="w-full min-h-[48px] p-3 rounded-xl border border-[var(--signova-border)] bg-[var(--signova-bg)] flex items-center justify-between text-left"
            >
              <span className="text-xs font-medium">
                Show my display name & weekly XP on opt-in leaderboard
              </span>
              <span className="font-mono-num text-xs font-semibold text-[var(--signova-primary)]">
                {profile.privacy.showOnLeaderboard ? 'Opted In' : 'Private'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[var(--signova-coral)]/50 text-[var(--signova-coral)] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[var(--signova-coral)]/10"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Local Learning Progress</span>
            </button>
          </div>
        </div>
      </section>

      {/* In-App Confirmation Modal for Reset */}
      {confirmResetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-[var(--signova-card)] border border-[var(--signova-border)] rounded-3xl p-6 max-w-md w-full space-y-4 shadow-lg">
            <div className="flex items-center gap-2 text-[var(--signova-coral)]">
              <Sparkles className="w-5 h-5" />
              <h3 id="reset-dialog-title" className="font-display text-lg font-bold">
                Reset local progress?
              </h3>
            </div>
            <p className="text-sm text-[var(--signova-muted)] leading-relaxed">
              This clears your local XP, streak, completed lessons, and onboarding answers on this device.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="min-h-[44px] px-4 rounded-xl border border-[var(--signova-border)] text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmResetOpen(false);
                  onResetProgress();
                }}
                className="min-h-[44px] px-4 rounded-xl bg-[var(--signova-coral)] text-white text-sm font-semibold"
              >
                Reset Progress
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
