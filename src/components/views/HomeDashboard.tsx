import React from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Flame,
  Lock,
  Play,
  RotateCcw,
  Sparkles,
  Target,
} from 'lucide-react';
import { LumiMascot } from '@/src/components/mascot/LumiMascot';
import { getLumiHomeDialogue } from '@/src/components/mascot/lumiDialogue';
import { ASL_UNITS, getNextUnlockedLesson } from '@/src/data/aslCurriculum';
import { BADGE_DEFINITIONS, DAILY_CHALLENGE } from '@/src/data/gamificationData';
import type { LearnerProfile, LearnerProgress, Lesson } from '@/src/types/signova';
import {
  getDueSignIds,
  getLevelProgress,
  getLocalDateKey,
} from '@/src/utils/gamificationEngine';

interface HomeDashboardProps {
  profile: LearnerProfile;
  progress: LearnerProgress;
  onStartLesson: (lesson: Lesson) => void;
  onOpenLearn: () => void;
  onOpenPractice: () => void;
}

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  profile,
  progress,
  onStartLesson,
  onOpenLearn,
  onOpenPractice,
}) => {
  const lumi = getLumiHomeDialogue(profile, progress);
  const nextLesson = getNextUnlockedLesson(progress.completedLessonIds);
  const levelInfo = getLevelProgress(progress.totalXp);
  const dueSignIds = getDueSignIds(progress.signMastery);
  const todayKey = getLocalDateKey();
  const dailyGoalPct = Math.min(
    100,
    Math.round((progress.todayMinutes / Math.max(1, profile.dailyGoalMinutes)) * 100)
  );
  const dailyChallengeDone = progress.dailyChallengeCompletedDate === todayKey;

  const upcomingBadges = BADGE_DEFINITIONS.filter(
    (b) => !progress.unlockedBadgeIds.includes(b.id)
  ).slice(0, 3);

  const maxWeeklyXp = Math.max(
    50,
    ...progress.weeklyActivity.map((d) => d.xp)
  );

  // Determine unlocked lesson status: first incomplete lesson is 'current'; completed are 'done'; future beyond next+1 are 'preview'
  const allLessons = ASL_UNITS.flatMap((u) => u.lessons);
  const nextIndex = allLessons.findIndex((l) => l.id === nextLesson.id);

  return (
    <div className="space-y-8">
      {/* HERO: Personalized Greeting + Lumi + Primary Continue Learning CTA */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 bg-[var(--signova-card)] border border-[var(--signova-border)] rounded-3xl p-6 sm:p-8 flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
            <div className="bg-[var(--signova-surface)] rounded-3xl p-4 shrink-0">
              <LumiMascot mood={lumi.mood} size="md" />
            </div>
            <div className="text-center sm:text-left">
              <p className="text-xs font-semibold text-[var(--signova-primary)] mb-1">
                Welcome back, {profile.displayName}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-balance">
                {lumi.headline}
              </h1>
              <p className="text-sm text-[var(--signova-muted)] mt-2 leading-relaxed max-w-xl">
                {lumi.body}
              </p>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-[var(--signova-border)] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs text-[var(--signova-muted)]">Up next in ASL</p>
              <p className="font-display font-bold text-base mt-0.5">{nextLesson.title}</p>
              <p className="text-xs text-[var(--signova-muted)] font-mono-num">
                {nextLesson.durationMinutes} min · +{nextLesson.xpReward} XP
              </p>
            </div>

            <button
              type="button"
              onClick={() => onStartLesson(nextLesson)}
              className="min-h-[50px] px-6 py-3 rounded-2xl bg-[var(--signova-primary)] hover:bg-[var(--signova-primary-hover)] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>CONTINUE LEARNING</span>
            </button>
          </div>
        </div>

        {/* Daily Goal & Streak Summary Card */}
        <div className="lg:col-span-4 bg-[var(--signova-card)] border border-[var(--signova-border)] rounded-3xl p-6 flex flex-col justify-between gap-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-[var(--signova-muted)]">Daily Goal</p>
              <p className="font-mono-num text-xl font-bold mt-0.5">
                {progress.todayMinutes} / {profile.dailyGoalMinutes} min
              </p>
            </div>
            <div className="relative w-14 h-14 flex items-center justify-center">
              <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
                <circle
                  cx="28"
                  cy="28"
                  r="22"
                  fill="none"
                  stroke="var(--signova-surface)"
                  strokeWidth="6"
                />
                <circle
                  cx="28"
                  cy="28"
                  r="22"
                  fill="none"
                  stroke="var(--signova-primary)"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={138.2}
                  strokeDashoffset={138.2 - (138.2 * dailyGoalPct) / 100}
                />
              </svg>
              <span className="absolute font-mono-num text-xs font-bold">{dailyGoalPct}%</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-[var(--signova-border)]">
            <div className="p-3 rounded-2xl bg-[var(--signova-surface)]">
              <div className="flex items-center gap-1.5 text-xs text-[var(--signova-muted)]">
                <Flame className="w-4 h-4 text-[var(--signova-ochre)]" />
                <span>Streak</span>
              </div>
              <p className="font-mono-num text-xl font-bold mt-1">{progress.currentStreak}d</p>
              <p className="text-[11px] text-[var(--signova-muted)] font-mono-num">
                {progress.streakFreezes} freeze{progress.streakFreezes === 1 ? '' : 's'}
              </p>
            </div>

            <div className="p-3 rounded-2xl bg-[var(--signova-surface)]">
              <div className="flex items-center gap-1.5 text-xs text-[var(--signova-muted)]">
                <Sparkles className="w-4 h-4 text-[var(--signova-primary)]" />
                <span>Level {levelInfo.level}</span>
              </div>
              <p className="font-mono-num text-xl font-bold mt-1">{progress.totalXp} XP</p>
              <p className="text-[11px] text-[var(--signova-muted)] font-mono-num">
                {levelInfo.percent}% to Lv {levelInfo.level + 1}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* WEEKLY PROGRESS + DAILY CHALLENGE + RECOMMENDATIONS */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Weekly Activity Bar Chart */}
        <div className="lg:col-span-5 bg-[var(--signova-card)] border border-[var(--signova-border)] rounded-3xl p-6">
          <div className="flex items-baseline justify-between mb-5">
            <h2 className="font-display text-lg font-bold">Weekly Progress</h2>
            <span className="font-mono-num text-xs text-[var(--signova-muted)]">
              {progress.weeklyLessonsCompleted} lessons this week
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2 items-end h-32 pt-4">
            {progress.weeklyActivity.map((day) => {
              const dt = new Date(`${day.date}T12:00:00`);
              const dayName = DAY_LABELS[dt.getDay()];
              const heightPct = day.xp > 0 ? Math.max(16, Math.round((day.xp / maxWeeklyXp) * 100)) : 8;
              const isToday = day.date === todayKey;
              return (
                <div key={day.date} className="flex flex-col items-center gap-2 h-full justify-end">
                  <span className="font-mono-num text-[10px] text-[var(--signova-muted)]">
                    {day.xp > 0 ? day.xp : ''}
                  </span>
                  <div className="w-full flex items-end justify-center h-20">
                    <div
                      className={`w-full max-w-[28px] rounded-t-lg transition-all ${
                        day.xp > 0
                          ? 'bg-[var(--signova-primary)]'
                          : 'bg-[var(--signova-surface)]'
                      } ${isToday ? 'ring-2 ring-[var(--signova-primary)]/40' : ''}`}
                      style={{ height: `${heightPct}%` }}
                      title={`${day.date}: ${day.xp} XP · ${day.minutes} min`}
                    />
                  </div>
                  <span
                    className={`text-[11px] font-medium ${
                      isToday ? 'text-[var(--signova-primary)] font-bold' : 'text-[var(--signova-muted)]'
                    }`}
                  >
                    {dayName}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Daily Challenge & Smart Recommendation */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-[var(--signova-card)] border border-[var(--signova-border)] rounded-3xl p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[var(--signova-ochre)] mb-1">
                  Daily Challenge
                </p>
                <h2 className="font-display text-lg font-bold">{DAILY_CHALLENGE.title}</h2>
                <p className="text-xs text-[var(--signova-muted)] mt-1 leading-relaxed">
                  {DAILY_CHALLENGE.description}
                </p>
              </div>
              {dailyChallengeDone ? (
                <CheckCircle2 className="w-6 h-6 text-[var(--signova-primary)] shrink-0" />
              ) : (
                <Target className="w-6 h-6 text-[var(--signova-ochre)] shrink-0" />
              )}
            </div>
            <p className="text-xs font-medium mt-3 text-[var(--signova-primary)]">
              {dailyChallengeDone ? 'Completed today!' : 'Active today — launch any lesson'}
            </p>
          </div>

          <div className="bg-[var(--signova-card)] border border-[var(--signova-border)] rounded-3xl p-6">
            <p className="text-xs font-semibold text-[var(--signova-primary)] mb-1">
              Recommended Next Step
            </p>
            {dueSignIds.length > 0 ? (
              <>
                <h3 className="font-display text-base font-bold">
                  {dueSignIds.length} sign{dueSignIds.length === 1 ? '' : 's'} ready for memory review
                </h3>
                <p className="text-xs text-[var(--signova-muted)] mt-1">
                  Spaced repetition keeps your ASL vocabulary crisp over time.
                </p>
                <button
                  type="button"
                  onClick={onOpenPractice}
                  className="mt-3 min-h-[40px] px-4 py-2 rounded-xl bg-[var(--signova-surface)] hover:border-[var(--signova-primary)] border border-[var(--signova-border)] text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Open Practice Studio</span>
                </button>
              </>
            ) : (
              <>
                <h3 className="font-display text-base font-bold">
                  Practise handshapes in the mirror
                </h3>
                <p className="text-xs text-[var(--signova-muted)] mt-1">
                  Check your palm orientation and facial expressions side by side.
                </p>
                <button
                  type="button"
                  onClick={onOpenPractice}
                  className="mt-3 min-h-[40px] px-4 py-2 rounded-xl bg-[var(--signova-surface)] hover:border-[var(--signova-primary)] border border-[var(--signova-border)] text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <span>Go to Camera Mirror</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Upcoming Achievements */}
        <div className="lg:col-span-3 bg-[var(--signova-card)] border border-[var(--signova-border)] rounded-3xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-bold">Achievements</h2>
            <span className="font-mono-num text-xs text-[var(--signova-muted)]">
              {progress.unlockedBadgeIds.length}/{BADGE_DEFINITIONS.length}
            </span>
          </div>
          <div className="space-y-3">
            {upcomingBadges.length > 0 ? (
              upcomingBadges.map((badge) => (
                <div
                  key={badge.id}
                  className="p-3 rounded-2xl bg-[var(--signova-surface)] flex items-start gap-3"
                >
                  <Award className="w-4 h-4 text-[var(--signova-ochre)] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold">{badge.title}</p>
                    <p className="text-[11px] text-[var(--signova-muted)] mt-0.5">
                      {badge.description}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-[var(--signova-primary)] font-medium">
                All starter achievements unlocked!
              </p>
            )}
          </div>
        </div>
      </section>

      {/* VISUAL ASL LEARNING PATH */}
      <section className="bg-[var(--signova-card)] border border-[var(--signova-border)] rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold">Your ASL Learning Path</h2>
            <p className="text-sm text-[var(--signova-muted)] mt-0.5">
              Completed milestones, your active lesson, and upcoming units across American Sign Language.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenLearn}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-[var(--signova-border)] bg-[var(--signova-surface)] hover:border-[var(--signova-primary)] text-xs font-semibold inline-flex items-center gap-1.5 self-start whitespace-nowrap"
          >
            <span>Browse Full Curriculum</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-6">
          {ASL_UNITS.map((unit) => {
            const completedInUnit = unit.lessons.filter((l) =>
              progress.completedLessonIds.includes(l.id)
            ).length;

            return (
              <div
                key={unit.id}
                className="border-t border-[var(--signova-border)] pt-5 first:border-t-0 first:pt-0"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                  <div>
                    <h3 className="font-display font-bold text-base sm:text-lg">{unit.title}</h3>
                    <p className="text-xs text-[var(--signova-muted)]">{unit.subtitle}</p>
                  </div>
                  <span className="font-mono-num text-xs text-[var(--signova-muted)]">
                    {completedInUnit}/{unit.lessons.length} completed
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {unit.lessons.map((lesson) => {
                    const isCompleted = progress.completedLessonIds.includes(lesson.id);
                    const isCurrent = lesson.id === nextLesson.id;
                    const lessonIdx = allLessons.findIndex((l) => l.id === lesson.id);
                    const isLocked = !isCompleted && !isCurrent && lessonIdx > nextIndex + 1;

                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => onStartLesson(lesson)}
                        className={`min-h-[84px] p-4 rounded-2xl border text-left flex items-center justify-between gap-3 transition-colors ${
                          isCurrent
                            ? 'border-2 border-[var(--signova-primary)] bg-[var(--signova-primary)]/10'
                            : isCompleted
                              ? 'border-[var(--signova-primary)]/40 bg-[var(--signova-surface)] hover:border-[var(--signova-primary)]'
                              : isLocked
                                ? 'border-[var(--signova-border)] bg-[var(--signova-bg)] opacity-75 hover:opacity-100'
                                : 'border-[var(--signova-border)] bg-[var(--signova-bg)] hover:border-[var(--signova-primary)]'
                        }`}
                      >
                        <div>
                          <p className="text-xs font-semibold text-[var(--signova-primary)]">
                            {isCompleted
                              ? 'Completed · Review'
                              : isCurrent
                                ? 'Current Lesson'
                                : isLocked
                                  ? 'Jump Ahead'
                                  : 'Unlocked'}
                          </p>
                          <p className="font-semibold text-sm mt-0.5">{lesson.title}</p>
                          <p className="text-[11px] text-[var(--signova-muted)] font-mono-num mt-1">
                            {lesson.durationMinutes} min · +{lesson.xpReward} XP
                          </p>
                        </div>

                        <div className="shrink-0">
                          {isCompleted ? (
                            <CheckCircle2 className="w-6 h-6 text-[var(--signova-primary)]" />
                          ) : isCurrent ? (
                            <div className="w-9 h-9 rounded-full bg-[var(--signova-primary)] text-white flex items-center justify-center">
                              <Play className="w-4 h-4 fill-current" />
                            </div>
                          ) : isLocked ? (
                            <Lock className="w-5 h-5 text-[var(--signova-muted)]" />
                          ) : (
                            <ArrowRight className="w-5 h-5 text-[var(--signova-muted)]" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
