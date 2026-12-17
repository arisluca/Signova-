import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Flame,
  Heart,
  RotateCcw,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import { HandshapeSvg, SignVisualDiagram } from '@/src/components/asl/SignVisualDiagram';
import { LumiMascot } from '@/src/components/mascot/LumiMascot';
import { getLumiLessonDialogue } from '@/src/components/mascot/lumiDialogue';
import { ASL_SIGNS } from '@/src/data/aslSigns';
import { BADGE_DEFINITIONS } from '@/src/data/gamificationData';
import type {
  ChoiceExercise,
  FingerspellingExercise,
  Lesson,
  LessonExercise,
  MatchingExercise,
  WatchExercise,
} from '@/src/types/signova';
import type { LessonCompletionOutcome } from '@/src/utils/gamificationEngine';

interface LessonPlayerProps {
  lesson: Lesson;
  isAlreadyCompleted: boolean;
  initialHearts: number;
  maxHearts: number;
  currentStreak: number;
  onExit: () => void;
  onComplete: (stats: {
    accuracy: number;
    totalQuestions: number;
    correctQuestions: number;
    perSignResults: { signId: string; isCorrect: boolean }[];
  }) => LessonCompletionOutcome;
  onGoToPractice: () => void;
}

const ALPHABET_POOL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export const LessonPlayer: React.FC<LessonPlayerProps> = ({
  lesson,
  isAlreadyCompleted,
  initialHearts,
  maxHearts,
  currentStreak,
  onExit,
  onComplete,
  onGoToPractice,
}) => {
  const [phase, setPhase] = useState<'intro' | 'active' | 'complete'>('intro');
  const [queue, setQueue] = useState<LessonExercise[]>(lesson.exercises);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [hearts, setHearts] = useState(initialHearts);

  // Per-exercise interaction state
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [selectedMatchSignId, setSelectedMatchSignId] = useState<string | null>(null);
  const [spelledLetters, setSpelledLetters] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    message: string;
  } | null>(null);

  // Scoring trackers
  const [totalAnswered, setTotalAnswered] = useState(0);
  const [correctAnswered, setCorrectAnswered] = useState(0);
  const [perSignResults, setPerSignResults] = useState<{ signId: string; isCorrect: boolean }[]>([]);
  const [completionOutcome, setCompletionOutcome] = useState<LessonCompletionOutcome | null>(null);

  const currentExercise = queue[currentIndex];
  const progressPercent =
    phase === 'complete'
      ? 100
      : Math.round(((currentIndex + (feedback ? 1 : 0)) / Math.max(1, queue.length)) * 100);

  // Deterministic letter bank for fingerspelling exercises
  const spellingChoices = useMemo(() => {
    if (!currentExercise || currentExercise.type !== 'fingerspelling') return [];
    const targetChars = currentExercise.targetWord.toUpperCase().split('');
    const uniqueTarget = Array.from(new Set(targetChars));
    const extras = ALPHABET_POOL.filter((ch) => !uniqueTarget.includes(ch)).slice(
      0,
      Math.max(4, 8 - uniqueTarget.length)
    );
    return [...uniqueTarget, ...extras].sort();
  }, [currentExercise]);

  // Deterministic shuffled meanings for matching exercises
  const matchingMeanings = useMemo(() => {
    if (!currentExercise || currentExercise.type !== 'matching') return [];
    return [...currentExercise.pairs].sort((a, b) => a.meaning.localeCompare(b.meaning));
  }, [currentExercise]);

  const resetExerciseState = () => {
    setSelectedOptionId(null);
    setMatchedPairIds([]);
    setSelectedMatchSignId(null);
    setSpelledLetters([]);
    setFeedback(null);
  };

  const recordOutcome = (isCorrect: boolean, explanation: string, signIds: string[]) => {
    setTotalAnswered((n) => n + 1);
    if (isCorrect) {
      setCorrectAnswered((n) => n + 1);
    } else {
      setHearts((h) => Math.max(0, h - 1));
      // Re-queue missed exercise once for active spaced recall inside the lesson
      if (currentExercise && !currentExercise.id.endsWith('-retry')) {
        setQueue((prev) => [
          ...prev,
          { ...currentExercise, id: `${currentExercise.id}-retry` },
        ]);
      }
    }

    if (signIds.length > 0) {
      setPerSignResults((prev) => [
        ...prev,
        ...signIds.map((signId) => ({ signId, isCorrect })),
      ]);
    }

    setFeedback({ isCorrect, message: explanation });
  };

  const handleCheckChoice = (ex: ChoiceExercise) => {
    if (!selectedOptionId || feedback) return;
    const isCorrect = selectedOptionId === ex.correctOptionId;
    const relatedSigns = ex.signId ? [ex.signId] : lesson.targetSignIds.slice(0, 1);
    recordOutcome(isCorrect, ex.explanation, relatedSigns);
  };

  const handleMatchingPairAttempt = (ex: MatchingExercise, meaningPairId: string) => {
    if (feedback || !selectedMatchSignId) return;
    const isMatch = selectedMatchSignId === meaningPairId;
    const matchedPair = ex.pairs.find((p) => p.id === meaningPairId);

    if (isMatch && matchedPair) {
      const nextMatched = [...matchedPairIds, meaningPairId];
      setMatchedPairIds(nextMatched);
      setSelectedMatchSignId(null);

      if (nextMatched.length === ex.pairs.length) {
        recordOutcome(
          true,
          ex.explanation,
          ex.pairs.map((p) => p.signId)
        );
      }
    } else {
      setSelectedMatchSignId(null);
      setHearts((h) => Math.max(0, h - 1));
    }
  };

  const handleCheckFingerspelling = (ex: FingerspellingExercise) => {
    if (feedback) return;
    const attempt = spelledLetters.join('');
    const target = ex.targetWord.toUpperCase();
    const isCorrect = attempt === target;
    const signIds = target
      .split('')
      .map((ch) => `alpha-${ch.toLowerCase()}`)
      .filter((id) => Boolean(ASL_SIGNS[id]));

    recordOutcome(
      isCorrect,
      isCorrect ? ex.explanation : `Target spelling was ${target}. ${ex.explanation}`,
      signIds
    );
  };

  const handleAdvance = () => {
    if (currentIndex + 1 < queue.length) {
      setCurrentIndex((i) => i + 1);
      resetExerciseState();
    } else {
      const accuracy =
        totalAnswered > 0 ? Math.round((correctAnswered / totalAnswered) * 100) : 100;
      const outcome = onComplete({
        accuracy,
        totalQuestions: totalAnswered,
        correctQuestions: correctAnswered,
        perSignResults,
      });
      setCompletionOutcome(outcome);
      setPhase('complete');
    }
  };

  const lumiEvent = feedback
    ? getLumiLessonDialogue({ type: feedback.isCorrect ? 'correct' : 'incorrect' })
    : null;

  // =========================================================
  // LESSON INTRO VIEW
  // =========================================================
  if (phase === 'intro') {
    return (
      <div className="min-h-screen bg-[var(--signova-bg)] text-[var(--signova-text)] px-4 py-6 sm:px-8 flex flex-col">
        <div className="max-w-3xl w-full mx-auto flex items-center justify-between">
          <button
            type="button"
            onClick={onExit}
            className="min-h-[44px] min-w-[44px] inline-flex items-center gap-2 text-sm font-medium text-[var(--signova-muted)] hover:text-[var(--signova-text)]"
          >
            <X className="w-5 h-5" />
            <span>Close</span>
          </button>
          <span className="font-mono-num text-xs text-[var(--signova-muted)]">
            {lesson.durationMinutes} min · {isAlreadyCompleted ? 'Practice Review (0 duplicate XP)' : `+${lesson.xpReward} XP`}
          </span>
        </div>

        <div className="max-w-3xl w-full mx-auto my-auto py-8">
          <div className="bg-[var(--signova-card)] border border-[var(--signova-border)] rounded-3xl p-6 sm:p-10 shadow-sm">
            <div className="flex flex-col sm:flex-row items-center gap-6 mb-6">
              <div className="bg-[var(--signova-surface)] rounded-3xl p-4 shrink-0">
                <LumiMascot mood="happy" size="md" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[var(--signova-primary)] mb-1">
                  {isAlreadyCompleted ? 'Practice Review Mode' : 'New Lesson'}
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-balance">
                  {lesson.title}
                </h1>
                <p className="text-sm text-[var(--signova-muted)] mt-1">{lesson.subtitle}</p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[var(--signova-surface)] mb-6">
              <p className="text-sm leading-relaxed">{lesson.introNote}</p>
            </div>

            <div className="mb-8">
              <p className="text-xs font-semibold text-[var(--signova-muted)] mb-3">
                Signs in this lesson ({lesson.targetSignIds.length})
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {lesson.targetSignIds.map((signId) => {
                  const sign = ASL_SIGNS[signId];
                  if (!sign) return null;
                  return (
                    <div
                      key={signId}
                      className="rounded-2xl border border-[var(--signova-border)] bg-[var(--signova-bg)] p-3 flex flex-col items-center text-center"
                    >
                      <HandshapeSvg
                        handshapeId={sign.handshapeId}
                        handCount={sign.handCount}
                        movementPattern={sign.movementPattern}
                        palmOrientation={sign.palmOrientation}
                        size={72}
                      />
                      <span className="font-mono-num text-xs font-bold mt-1">{sign.gloss}</span>
                      <span className="text-[11px] text-[var(--signova-muted)] truncate max-w-full">
                        {sign.english}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setPhase('active')}
              className="w-full min-h-[52px] rounded-2xl bg-[var(--signova-primary)] hover:bg-[var(--signova-primary-hover)] text-white font-semibold text-base inline-flex items-center justify-center gap-2 transition-colors"
            >
              <span>{isAlreadyCompleted ? 'Start Review Session' : 'Start Lesson'}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================
  // LESSON COMPLETION VIEW
  // =========================================================
  if (phase === 'complete' && completionOutcome) {
    const accuracy =
      totalAnswered > 0 ? Math.round((correctAnswered / totalAnswered) * 100) : 100;
    const celebrationDialogue = getLumiLessonDialogue({
      type: completionOutcome.isFirstCompletion ? 'complete' : 'review',
      streak: completionOutcome.updatedProgress.currentStreak,
      xpEarned: completionOutcome.xpEarned,
      isFirstCompletion: completionOutcome.isFirstCompletion,
    });

    return (
      <div className="min-h-screen bg-[var(--signova-bg)] text-[var(--signova-text)] px-4 py-8 sm:px-8 flex items-center justify-center">
        <div className="max-w-xl w-full bg-[var(--signova-card)] border border-[var(--signova-border)] rounded-3xl p-6 sm:p-10 shadow-sm text-center">
          <div className="inline-flex bg-[var(--signova-surface)] rounded-3xl p-5 mb-5">
            <LumiMascot mood={celebrationDialogue.mood} size="lg" />
          </div>

          <h1 className="font-display text-3xl font-bold text-balance">
            {celebrationDialogue.headline}
          </h1>
          <p className="text-sm text-[var(--signova-muted)] mt-2 leading-relaxed max-w-md mx-auto">
            {celebrationDialogue.body}
          </p>

          <div className="grid grid-cols-3 gap-3 my-7">
            <div className="rounded-2xl bg-[var(--signova-surface)] p-4">
              <Sparkles className="w-5 h-5 text-[var(--signova-primary)] mx-auto mb-1" />
              <p className="font-mono-num text-2xl font-bold">
                +{completionOutcome.xpEarned}
              </p>
              <p className="text-xs text-[var(--signova-muted)]">
                {completionOutcome.isFirstCompletion ? 'XP Earned' : 'Review Mode'}
              </p>
            </div>
            <div className="rounded-2xl bg-[var(--signova-surface)] p-4">
              <Flame className="w-5 h-5 text-[var(--signova-ochre)] mx-auto mb-1" />
              <p className="font-mono-num text-2xl font-bold">
                {completionOutcome.updatedProgress.currentStreak}d
              </p>
              <p className="text-xs text-[var(--signova-muted)]">Current Streak</p>
            </div>
            <div className="rounded-2xl bg-[var(--signova-surface)] p-4">
              <CheckCircle2 className="w-5 h-5 text-[var(--signova-primary)] mx-auto mb-1" />
              <p className="font-mono-num text-2xl font-bold">{accuracy}%</p>
              <p className="text-xs text-[var(--signova-muted)]">Accuracy</p>
            </div>
          </div>

          {completionOutcome.newlyUnlockedBadges.length > 0 && (
            <div className="mb-7 p-4 rounded-2xl border border-[var(--signova-ochre)]/40 bg-[var(--signova-ochre)]/10 text-left">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--signova-ochre)] mb-2">
                <Award className="w-4 h-4" />
                <span>New Achievement Unlocked!</span>
              </div>
              <div className="space-y-1">
                {completionOutcome.newlyUnlockedBadges.map((id) => {
                  const badge = BADGE_DEFINITIONS.find((b) => b.id === id);
                  if (!badge) return null;
                  return (
                    <p key={id} className="text-sm font-medium">
                      {badge.title} — <span className="text-[var(--signova-muted)]">{badge.description}</span>
                    </p>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={onExit}
              className="flex-1 min-h-[48px] px-5 py-3 rounded-xl bg-[var(--signova-primary)] hover:bg-[var(--signova-primary-hover)] text-white font-semibold text-sm transition-colors"
            >
              Return to Dashboard
            </button>
            <button
              type="button"
              onClick={onGoToPractice}
              className="flex-1 min-h-[48px] px-5 py-3 rounded-xl border border-[var(--signova-border)] bg-[var(--signova-surface)] hover:border-[var(--signova-primary)] font-semibold text-sm transition-colors"
            >
              Try in Camera Mirror
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================
  // ACTIVE EXERCISE VIEW
  // =========================================================
  return (
    <div className="min-h-screen bg-[var(--signova-bg)] text-[var(--signova-text)] flex flex-col">
      {/* Top Progress Bar */}
      <header className="sticky top-0 z-20 bg-[var(--signova-bg)]/95 backdrop-blur-sm border-b border-[var(--signova-border)] px-4 py-3 sm:px-8">
        <div className="max-w-3xl mx-auto flex items-center gap-4">
          <button
            type="button"
            onClick={onExit}
            aria-label="Exit lesson"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[var(--signova-muted)] hover:text-[var(--signova-text)] hover:bg-[var(--signova-surface)]"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex-1">
            <div className="h-3 rounded-full bg-[var(--signova-surface)] overflow-hidden">
              <div
                className="h-full bg-[var(--signova-primary)] transition-all duration-200 rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-1 text-sm font-mono-num" aria-label={`${hearts} of ${maxHearts} practice hearts remaining`}>
              <Heart className="w-4 h-4 text-[var(--signova-coral)] fill-current" />
              <span>{hearts}</span>
            </div>
            <span className="hidden sm:inline font-mono-num text-xs text-[var(--signova-muted)]">
              {currentIndex + 1}/{queue.length}
            </span>
          </div>
        </div>
      </header>

      {/* Main Exercise Workspace */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-6 sm:px-8 sm:py-8">
        {hearts === 0 && !feedback && (
          <div className="mb-5 p-4 rounded-2xl bg-[var(--signova-ochre)]/10 border border-[var(--signova-ochre)]/40 flex items-center justify-between gap-4">
            <p className="text-xs sm:text-sm">
              You used all your mistake hearts—keep learning at zero penalty! Lumi believes in persistence over perfection.
            </p>
            <button
              type="button"
              onClick={() => setHearts(maxHearts)}
              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[var(--signova-ochre)] text-white text-xs font-semibold whitespace-nowrap shrink-0"
            >
              Refill Hearts
            </button>
          </div>
        )}

        <div className="mb-2 text-xs font-semibold text-[var(--signova-primary)]">
          {{
            watch: 'Watch & Learn',
            identify: 'Identify the Sign',
            multiple_choice: 'Multiple Choice',
            matching: 'Match Signs & Meanings',
            fingerspelling: 'Fingerspelling Practice',
            memory: 'Memory Challenge',
            conversation: 'Conversation Grammar',
            visual_quiz: 'Visual Quiz',
          }[currentExercise.type]}
        </div>

        <h2 className="font-display text-2xl sm:text-3xl font-bold text-balance mb-6">
          {currentExercise.prompt}
        </h2>

        {/* A. WATCH AND LEARN */}
        {currentExercise.type === 'watch' && (() => {
          const ex = currentExercise as WatchExercise;
          const sign = ASL_SIGNS[ex.signId];
          if (!sign) return null;
          return (
            <div className="space-y-5">
              <SignVisualDiagram sign={sign} />
              <div className="p-4 rounded-2xl bg-[var(--signova-card)] border border-[var(--signova-border)] flex items-start gap-3">
                <LumiMascot mood="happy" size="sm" />
                <div>
                  <p className="text-xs font-semibold text-[var(--signova-primary)]">Lumi’s Tip</p>
                  <p className="text-sm mt-0.5 leading-relaxed">{ex.highlightTip}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleAdvance}
                className="w-full min-h-[50px] rounded-2xl bg-[var(--signova-primary)] hover:bg-[var(--signova-primary-hover)] text-white font-semibold text-base inline-flex items-center justify-center gap-2 transition-colors"
              >
                <span>Got it — Next</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          );
        })()}

        {/* B, C, F, G, H. CHOICE-BASED EXERCISES */}
        {(currentExercise.type === 'identify' ||
          currentExercise.type === 'multiple_choice' ||
          currentExercise.type === 'memory' ||
          currentExercise.type === 'conversation' ||
          currentExercise.type === 'visual_quiz') && (() => {
          const ex = currentExercise as ChoiceExercise;
          const sign = ex.signId ? ASL_SIGNS[ex.signId] : undefined;

          return (
            <div className="space-y-6">
              {ex.scenarioContext && (
                <div className="p-4 rounded-2xl bg-[var(--signova-surface)] border border-[var(--signova-border)] text-sm">
                  <span className="font-semibold">Scenario: </span>
                  {ex.scenarioContext}
                </div>
              )}

              {sign && (
                <div className="flex flex-col items-center justify-center p-6 rounded-3xl bg-[var(--signova-surface)] border border-[var(--signova-border)]">
                  <HandshapeSvg
                    handshapeId={sign.handshapeId}
                    handCount={sign.handCount}
                    movementPattern={sign.movementPattern}
                    palmOrientation={sign.palmOrientation}
                    size={156}
                  />
                  <div className="mt-3 text-xs text-[var(--signova-muted)] text-center">
                    <span>Location: {sign.location}</span>
                    <span aria-hidden="true"> · </span>
                    <span>Palm: {sign.palmOrientation}</span>
                    <span aria-hidden="true"> · </span>
                    <span>Movement: {sign.movement}</span>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ex.options.map((opt) => {
                  const isSelected = selectedOptionId === opt.id;
                  const isCorrectOpt = opt.id === ex.correctOptionId;
                  let borderClass =
                    'border-[var(--signova-border)] bg-[var(--signova-card)] hover:border-[var(--signova-primary)]';
                  if (feedback) {
                    if (isCorrectOpt) {
                      borderClass = 'border-[var(--signova-primary)] bg-[var(--signova-primary)]/12';
                    } else if (isSelected && !feedback.isCorrect) {
                      borderClass = 'border-[var(--signova-coral)] bg-[var(--signova-coral)]/12';
                    }
                  } else if (isSelected) {
                    borderClass = 'border-[var(--signova-primary)] bg-[var(--signova-primary)]/10';
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={Boolean(feedback)}
                      onClick={() => setSelectedOptionId(opt.id)}
                      className={`min-h-[60px] p-4 rounded-2xl border-2 text-left transition-colors ${borderClass}`}
                    >
                      <p className="font-semibold text-base">{opt.label}</p>
                      {opt.sublabel && (
                        <p className="text-xs text-[var(--signova-muted)] mt-1">{opt.sublabel}</p>
                      )}
                    </button>
                  );
                })}
              </div>

              {!feedback && (
                <button
                  type="button"
                  disabled={!selectedOptionId}
                  onClick={() => handleCheckChoice(ex)}
                  className="w-full min-h-[50px] rounded-2xl bg-[var(--signova-primary)] hover:bg-[var(--signova-primary-hover)] disabled:opacity-45 text-white font-semibold text-base transition-colors"
                >
                  Check Answer
                </button>
              )}
            </div>
          );
        })()}

        {/* D. MATCHING EXERCISE */}
        {currentExercise.type === 'matching' && (() => {
          const ex = currentExercise as MatchingExercise;
          return (
            <div className="space-y-5">
              <p className="text-sm text-[var(--signova-muted)]">
                Select a sign card on the left, then select its matching meaning on the right.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-3">
                  {ex.pairs.map((pair) => {
                    const sign = ASL_SIGNS[pair.signId];
                    const isMatched = matchedPairIds.includes(pair.id);
                    const isSelected = selectedMatchSignId === pair.id;
                    if (!sign) return null;
                    return (
                      <button
                        key={pair.id}
                        type="button"
                        disabled={isMatched || Boolean(feedback)}
                        onClick={() => setSelectedMatchSignId(pair.id)}
                        className={`w-full min-h-[82px] p-3 rounded-2xl border-2 flex items-center gap-3 transition-colors ${
                          isMatched
                            ? 'border-[var(--signova-primary)]/40 bg-[var(--signova-primary)]/10 opacity-65'
                            : isSelected
                              ? 'border-[var(--signova-primary)] bg-[var(--signova-primary)]/10'
                              : 'border-[var(--signova-border)] bg-[var(--signova-card)] hover:border-[var(--signova-primary)]'
                        }`}
                      >
                        <HandshapeSvg
                          handshapeId={sign.handshapeId}
                          handCount={sign.handCount}
                          movementPattern={sign.movementPattern}
                          palmOrientation={sign.palmOrientation}
                          size={62}
                        />
                        <span className="text-xs text-[var(--signova-muted)] text-left">
                          {sign.location} · Palm {sign.palmOrientation}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-3">
                  {matchingMeanings.map((pair) => {
                    const isMatched = matchedPairIds.includes(pair.id);
                    return (
                      <button
                        key={pair.id}
                        type="button"
                        disabled={isMatched || !selectedMatchSignId || Boolean(feedback)}
                        onClick={() => handleMatchingPairAttempt(ex, pair.id)}
                        className={`w-full min-h-[82px] p-4 rounded-2xl border-2 text-left font-semibold text-base flex items-center justify-between transition-colors ${
                          isMatched
                            ? 'border-[var(--signova-primary)]/40 bg-[var(--signova-primary)]/10 opacity-65'
                            : selectedMatchSignId
                              ? 'border-[var(--signova-border)] bg-[var(--signova-card)] hover:border-[var(--signova-primary)]'
                              : 'border-[var(--signova-border)] bg-[var(--signova-surface)]'
                        }`}
                      >
                        <span>{pair.meaning}</span>
                        {isMatched && <CheckCircle2 className="w-5 h-5 text-[var(--signova-primary)]" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })()}

        {/* E. FINGERSPELLING EXERCISE */}
        {currentExercise.type === 'fingerspelling' && (() => {
          const ex = currentExercise as FingerspellingExercise;
          const targetLetters = ex.targetWord.toUpperCase().split('');
          return (
            <div className="space-y-6">
              {ex.mode === 'decode' ? (
                <div className="p-5 rounded-3xl bg-[var(--signova-surface)] border border-[var(--signova-border)]">
                  <p className="text-xs font-semibold text-[var(--signova-muted)] mb-3">
                    Read these ASL handshapes left to right:
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-4">
                    {targetLetters.map((letter, idx) => {
                      const sign = ASL_SIGNS[`alpha-${letter.toLowerCase()}`];
                      if (!sign) return null;
                      return (
                        <div
                          key={`${letter}-${idx}`}
                          className="p-3 rounded-2xl bg-[var(--signova-card)] border border-[var(--signova-border)] flex flex-col items-center"
                        >
                          <HandshapeSvg
                            handshapeId={sign.handshapeId}
                            movementPattern={sign.movementPattern}
                            palmOrientation={sign.palmOrientation}
                            size={86}
                          />
                          <span className="font-mono-num text-[11px] text-[var(--signova-muted)]">
                            #{idx + 1}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="p-5 rounded-3xl bg-[var(--signova-surface)] border border-[var(--signova-border)] text-center">
                  <p className="text-xs text-[var(--signova-muted)] mb-1">Tap the handshapes in order to spell:</p>
                  <p className="font-display text-3xl font-bold tracking-widest font-mono-num">
                    {ex.targetWord.toUpperCase()}
                  </p>
                </div>
              )}

              <p className="text-xs text-[var(--signova-muted)]">{ex.hint}</p>

              {/* Answer slots */}
              <div className="flex items-center justify-center gap-2 min-h-[56px]">
                {targetLetters.map((_, idx) => (
                  <div
                    key={idx}
                    className="w-12 h-14 rounded-xl border-2 border-[var(--signova-border)] bg-[var(--signova-card)] flex items-center justify-center font-mono-num text-xl font-bold"
                  >
                    {spelledLetters[idx] ?? ''}
                  </div>
                ))}
                {spelledLetters.length > 0 && !feedback && (
                  <button
                    type="button"
                    onClick={() => setSpelledLetters([])}
                    aria-label="Clear spelled letters"
                    className="min-h-[44px] min-w-[44px] ml-2 rounded-xl border border-[var(--signova-border)] flex items-center justify-center text-[var(--signova-muted)] hover:text-[var(--signova-text)]"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Letter / Handshape Bank */}
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                {spellingChoices.map((ch) => {
                  const sign = ASL_SIGNS[`alpha-${ch.toLowerCase()}`];
                  return (
                    <button
                      key={ch}
                      type="button"
                      disabled={Boolean(feedback) || spelledLetters.length >= targetLetters.length}
                      onClick={() => setSpelledLetters((prev) => [...prev, ch])}
                      className="min-h-[56px] p-2 rounded-xl border border-[var(--signova-border)] bg-[var(--signova-card)] hover:border-[var(--signova-primary)] disabled:opacity-45 flex flex-col items-center justify-center transition-colors"
                    >
                      {ex.mode === 'spell' && sign ? (
                        <HandshapeSvg handshapeId={sign.handshapeId} size={46} />
                      ) : (
                        <span className="font-mono-num font-bold text-lg">{ch}</span>
                      )}
                    </button>
                  );
                })}
              </div>

              {!feedback && (
                <button
                  type="button"
                  disabled={spelledLetters.length !== targetLetters.length}
                  onClick={() => handleCheckFingerspelling(ex)}
                  className="w-full min-h-[50px] rounded-2xl bg-[var(--signova-primary)] hover:bg-[var(--signova-primary-hover)] disabled:opacity-45 text-white font-semibold text-base transition-colors"
                >
                  Check Spelling
                </button>
              )}
            </div>
          );
        })()}

        {/* Immediate Feedback Drawer (Accessible aria-live) */}
        {feedback && lumiEvent && (
          <div
            role="status"
            aria-live="polite"
            className={`mt-6 rounded-3xl p-5 border-2 ${
              feedback.isCorrect
                ? 'border-[var(--signova-primary)] bg-[var(--signova-primary)]/10'
                : 'border-[var(--signova-coral)] bg-[var(--signova-coral)]/10'
            }`}
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <LumiMascot mood={lumiEvent.mood} size="sm" />
                <div>
                  <div className="flex items-center gap-2 font-display font-bold text-base">
                    {feedback.isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-[var(--signova-primary)] shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-[var(--signova-coral)] shrink-0" />
                    )}
                    <span>{lumiEvent.headline}</span>
                  </div>
                  <p className="text-sm mt-1 leading-relaxed">{feedback.message}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAdvance}
                className={`w-full sm:w-auto min-h-[48px] px-6 py-2.5 rounded-xl text-white font-semibold text-sm inline-flex items-center justify-center gap-2 shrink-0 transition-colors ${
                  feedback.isCorrect
                    ? 'bg-[var(--signova-primary)] hover:bg-[var(--signova-primary-hover)]'
                    : 'bg-[var(--signova-coral)] hover:opacity-90'
                }`}
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
