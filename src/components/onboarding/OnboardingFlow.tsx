import React, { useState } from 'react';
import { ArrowRight, ChevronLeft, Clock, Compass, HeartHandshake, Sparkles } from 'lucide-react';
import { LumiMascot } from '@/src/components/mascot/LumiMascot';
import type {
  DailyGoalMinutes,
  ExperienceLevel,
  LumiMood,
  MotivationOption,
} from '@/src/types/signova';

interface OnboardingFlowProps {
  onComplete: (answers: {
    displayName: string;
    motivation: MotivationOption | null;
    experienceLevel: ExperienceLevel | null;
    dailyGoalMinutes: DailyGoalMinutes;
  }) => void;
}

const MOTIVATIONS: { id: MotivationOption; title: string; detail: string }[] = [
  {
    id: 'communicate_deaf',
    title: 'Communicate with Deaf people',
    detail: 'Build respectful, natural everyday conversation skills.',
  },
  {
    id: 'family_friend',
    title: 'Deaf family member or friend',
    detail: 'Deepen connection with the people closest to you.',
  },
  {
    id: 'new_language',
    title: 'Learn a new visual language',
    detail: 'Explore ASL grammar, spatial storytelling, and expression.',
  },
  {
    id: 'deaf_hoh_practice',
    title: 'I am Deaf or hard of hearing',
    detail: 'Practise, refine, or build confidence with ASL signs.',
  },
  {
    id: 'student_educator',
    title: 'Student or educator',
    detail: 'Reinforce classroom study with spaced repetition.',
  },
  {
    id: 'other',
    title: 'Other personal goal',
    detail: 'Learn at your own pace with welcoming daily lessons.',
  },
];

const EXPERIENCE_LEVELS: { id: ExperienceLevel; title: string; detail: string }[] = [
  {
    id: 'beginner',
    title: 'Complete beginner',
    detail: 'Starting fresh with the ASL alphabet and foundational signs.',
  },
  {
    id: 'few_signs',
    title: 'Know a few signs',
    detail: 'Recognize basic greetings or fingerspelling.',
  },
  {
    id: 'intermediate',
    title: 'Intermediate',
    detail: 'Comfortable with everyday topics and simple sentences.',
  },
  {
    id: 'advanced',
    title: 'Advanced',
    detail: 'Focused on fluency, non-manual markers, and storytelling.',
  },
];

const DAILY_GOALS: { minutes: DailyGoalMinutes; label: string; note: string }[] = [
  { minutes: 5, label: '5 minutes / day', note: 'Relaxed — one quick lesson' },
  { minutes: 10, label: '10 minutes / day', note: 'Steady — build lasting recall' },
  { minutes: 15, label: '15 minutes / day', note: 'Committed — lesson + mirror practice' },
  { minutes: 20, label: '20 minutes / day', note: 'Immersive — rapid ASL momentum' },
];

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({ onComplete }) => {
  const [step, setStep] = useState<number>(1);
  const [displayName, setDisplayName] = useState<string>('');
  const [motivation, setMotivation] = useState<MotivationOption | null>(null);
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel | null>(null);
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState<DailyGoalMinutes>(10);

  const lumiMood: LumiMood =
    step === 1 ? 'happy' : step === 5 ? 'excited' : step === 4 ? 'proud' : 'encouraging';

  const handleFinish = () => {
    onComplete({
      displayName: displayName.trim() || 'Signova Learner',
      motivation,
      experienceLevel,
      dailyGoalMinutes,
    });
  };

  return (
    <div className="min-h-screen bg-[var(--signova-bg)] text-[var(--signova-text)] flex flex-col justify-between px-4 py-6 sm:px-8">
      {/* Top Progress Bar */}
      <div className="max-w-2xl w-full mx-auto flex items-center justify-between gap-4">
        {step > 1 ? (
          <button
            type="button"
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            className="min-h-[44px] min-w-[44px] inline-flex items-center gap-1.5 text-sm font-medium text-[var(--signova-muted)] hover:text-[var(--signova-text)] transition-colors whitespace-nowrap shrink-0"
            aria-label="Go back to previous onboarding step"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
        ) : (
          <span className="font-display text-lg font-bold tracking-tight text-[var(--signova-primary)] whitespace-nowrap">
            Signova
          </span>
        )}

        <div className="flex-1 max-w-xs flex items-center gap-2" aria-label={`Onboarding step ${step} of 5`}>
          {[1, 2, 3, 4, 5].map((idx) => (
            <div
              key={idx}
              className={`h-2 flex-1 rounded-full transition-colors duration-200 ${
                idx <= step
                  ? 'bg-[var(--signova-primary)]'
                  : 'bg-[var(--signova-border)]'
              }`}
            />
          ))}
        </div>

        <span className="font-mono-num text-xs text-[var(--signova-muted)] whitespace-nowrap shrink-0">
          {step} / 5
        </span>
      </div>

      {/* Main Step Content */}
      <main className="max-w-2xl w-full mx-auto my-8">
        {step === 1 && (
          <div className="bg-[var(--signova-card)] border border-[var(--signova-border)] rounded-3xl p-6 sm:p-10 shadow-sm">
            <div className="flex flex-col sm:flex-row items-center gap-6 sm:gap-8">
              <div className="shrink-0 bg-[var(--signova-surface)] rounded-3xl p-5">
                <LumiMascot mood={lumiMood} size="lg" />
              </div>
              <div className="text-center sm:text-left">
                <p className="text-xs font-semibold tracking-wide text-[var(--signova-primary)] mb-2">
                  American Sign Language
                </p>
                <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance mb-3">
                  Communication should have no barriers.
                </h1>
                <p className="text-[var(--signova-muted)] text-base leading-relaxed">
                  Learn to sign. Connect beyond words. Meet Lumi, your friendly guide to authentic ASL handshapes, grammar, and Deaf culture.
                </p>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-[var(--signova-border)]">
              <label htmlFor="onboarding-name" className="block text-sm font-medium mb-2">
                What should Lumi call you? <span className="text-[var(--signova-muted)]">(optional)</span>
              </label>
              <input
                id="onboarding-name"
                type="text"
                maxLength={40}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Your first name or nickname"
                className="w-full min-h-[48px] px-4 rounded-xl bg-[var(--signova-bg)] border border-[var(--signova-border)] text-[var(--signova-text)] placeholder:text-[var(--signova-muted)] focus:border-[var(--signova-primary)] focus:outline-none"
              />
            </div>

            <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-xl bg-[var(--signova-primary)] hover:bg-[var(--signova-primary-hover)] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <span>Begin Setup</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleFinish}
                className="w-full sm:w-auto min-h-[44px] px-4 py-2 text-sm font-medium text-[var(--signova-muted)] hover:text-[var(--signova-text)] transition-colors whitespace-nowrap"
              >
                Skip straight to Guest Learning
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="bg-[var(--signova-card)] border border-[var(--signova-border)] rounded-3xl p-6 sm:p-8 shadow-sm">
            <div className="flex items-center gap-4 mb-6">
              <LumiMascot mood={lumiMood} size="sm" />
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-balance">
                  Why are you learning sign language?
                </h1>
                <p className="text-sm text-[var(--signova-muted)] mt-1">
                  This helps tailor your welcome tips and practice recommendations.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {MOTIVATIONS.map((item) => {
                const selected = motivation === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setMotivation(item.id)}
                    className={`min-h-[68px] text-left p-4 rounded-2xl border transition-colors ${
                      selected
                        ? 'border-[var(--signova-primary)] bg-[var(--signova-primary)]/10'
                        : 'border-[var(--signova-border)] bg-[var(--signova-bg)] hover:border-[var(--signova-primary)]/60'
                    }`}
                  >
                    <p className="font-semibold text-sm">{item.title}</p>
                    <p className="text-xs text-[var(--signova-muted)] mt-1 leading-relaxed">
                      {item.detail}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setMotivation(null);
                  setStep(3);
                }}
                className="min-h-[44px] px-4 py-2 text-sm font-medium text-[var(--signova-muted)] hover:text-[var(--signova-text)] whitespace-nowrap"
              >
                Skip this question
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="min-h-[48px] px-6 py-2.5 rounded-xl bg-[var(--signova-primary)] hover:bg-[var(--signova-primary-hover)] text-white font-semibold text-sm inline-flex items-center gap-2 whitespace-nowrap"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="bg-[var(--signova-card)] border border-[var(--signova-border)] rounded-3xl p-6 sm:p-8 shadow-sm">
            <div className="flex items-center gap-4 mb-6">
              <LumiMascot mood={lumiMood} size="sm" />
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-balance">
                  What is your current ASL experience?
                </h1>
                <p className="text-sm text-[var(--signova-muted)] mt-1">
                  Every level has access to the full 9-unit curriculum—never locked behind tests.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {EXPERIENCE_LEVELS.map((lvl) => {
                const selected = experienceLevel === lvl.id;
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => setExperienceLevel(lvl.id)}
                    className={`w-full min-h-[60px] text-left p-4 rounded-2xl border transition-colors flex items-center justify-between gap-4 ${
                      selected
                        ? 'border-[var(--signova-primary)] bg-[var(--signova-primary)]/10'
                        : 'border-[var(--signova-border)] bg-[var(--signova-bg)] hover:border-[var(--signova-primary)]/60'
                    }`}
                  >
                    <div>
                      <p className="font-semibold text-sm">{lvl.title}</p>
                      <p className="text-xs text-[var(--signova-muted)] mt-0.5">{lvl.detail}</p>
                    </div>
                    <Compass
                      className={`w-5 h-5 shrink-0 ${
                        selected ? 'text-[var(--signova-primary)]' : 'text-[var(--signova-muted)]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setExperienceLevel(null);
                  setStep(4);
                }}
                className="min-h-[44px] px-4 py-2 text-sm font-medium text-[var(--signova-muted)] hover:text-[var(--signova-text)] whitespace-nowrap"
              >
                Skip this question
              </button>
              <button
                type="button"
                onClick={() => setStep(4)}
                className="min-h-[48px] px-6 py-2.5 rounded-xl bg-[var(--signova-primary)] hover:bg-[var(--signova-primary-hover)] text-white font-semibold text-sm inline-flex items-center gap-2 whitespace-nowrap"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="bg-[var(--signova-card)] border border-[var(--signova-border)] rounded-3xl p-6 sm:p-8 shadow-sm">
            <div className="flex items-center gap-4 mb-6">
              <LumiMascot mood={lumiMood} size="sm" />
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-balance">
                  Choose your daily learning goal
                </h1>
                <p className="text-sm text-[var(--signova-muted)] mt-1">
                  Short, consistent daily practice beats cramming. You can adjust this anytime.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {DAILY_GOALS.map((goal) => {
                const selected = dailyGoalMinutes === goal.minutes;
                return (
                  <button
                    key={goal.minutes}
                    type="button"
                    onClick={() => setDailyGoalMinutes(goal.minutes)}
                    className={`min-h-[72px] text-left p-4 rounded-2xl border transition-colors flex items-start gap-3 ${
                      selected
                        ? 'border-[var(--signova-primary)] bg-[var(--signova-primary)]/10'
                        : 'border-[var(--signova-border)] bg-[var(--signova-bg)] hover:border-[var(--signova-primary)]/60'
                    }`}
                  >
                    <Clock
                      className={`w-5 h-5 mt-0.5 shrink-0 ${
                        selected ? 'text-[var(--signova-primary)]' : 'text-[var(--signova-muted)]'
                      }`}
                    />
                    <div>
                      <p className="font-semibold text-sm font-mono-num">{goal.label}</p>
                      <p className="text-xs text-[var(--signova-muted)] mt-1">{goal.note}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep(5)}
                className="min-h-[44px] px-4 py-2 text-sm font-medium text-[var(--signova-muted)] hover:text-[var(--signova-text)] whitespace-nowrap"
              >
                Use 10 min default
              </button>
              <button
                type="button"
                onClick={() => setStep(5)}
                className="min-h-[48px] px-6 py-2.5 rounded-xl bg-[var(--signova-primary)] hover:bg-[var(--signova-primary-hover)] text-white font-semibold text-sm inline-flex items-center gap-2 whitespace-nowrap"
              >
                <span>Preview ASL Journey</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="bg-[var(--signova-card)] border border-[var(--signova-border)] rounded-3xl p-6 sm:p-8 shadow-sm">
            <div className="flex flex-col sm:flex-row items-center gap-6 mb-6">
              <div className="bg-[var(--signova-surface)] rounded-3xl p-4 shrink-0">
                <LumiMascot mood="celebratory" size="md" />
              </div>
              <div className="text-center sm:text-left">
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-balance">
                  Your ASL journey is ready
                </h1>
                <p className="text-sm text-[var(--signova-muted)] mt-1.5 leading-relaxed">
                  9 progressive units—from the A–Z manual alphabet and numbers to ASL grammar, non-manual markers, and real conversations.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
              <div className="p-4 rounded-2xl bg-[var(--signova-surface)]">
                <Sparkles className="w-5 h-5 text-[var(--signova-primary)] mb-2" />
                <p className="font-semibold text-sm">Authentic ASL</p>
                <p className="text-xs text-[var(--signova-muted)] mt-1">
                  Handshape, orientation, movement, and facial cues taught together.
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-[var(--signova-surface)]">
                <HeartHandshake className="w-5 h-5 text-[var(--signova-ochre)] mb-2" />
                <p className="font-semibold text-sm">Guest Access Ready</p>
                <p className="text-xs text-[var(--signova-muted)] mt-1">
                  Progress saves locally right away, with optional cloud sync later.
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-[var(--signova-surface)]">
                <Clock className="w-5 h-5 text-[var(--signova-coral)] mb-2" />
                <p className="font-semibold text-sm font-mono-num">{dailyGoalMinutes} min / day</p>
                <p className="text-xs text-[var(--signova-muted)] mt-1">
                  Kind streak tracking that never punishes missed days.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleFinish}
              className="w-full min-h-[52px] px-6 py-3.5 rounded-2xl bg-[var(--signova-primary)] hover:bg-[var(--signova-primary-hover)] text-white font-semibold text-base inline-flex items-center justify-center gap-2 transition-colors"
            >
              <span>Start Learning ASL</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </main>

      <footer className="max-w-2xl w-full mx-auto text-center text-xs text-[var(--signova-muted)]">
        Signova · Making communication accessible to everyone
      </footer>
    </div>
  );
};
