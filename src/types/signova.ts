export type NavTab = 'home' | 'learn' | 'practice' | 'community' | 'profile';

export type SignLanguageId = 'asl' | 'bsl' | 'isl' | 'auslan';

export type MotivationOption =
  | 'communicate_deaf'
  | 'family_friend'
  | 'new_language'
  | 'deaf_hoh_practice'
  | 'student_educator'
  | 'other';

export type ExperienceLevel = 'beginner' | 'few_signs' | 'intermediate' | 'advanced';

export type DailyGoalMinutes = 5 | 10 | 15 | 20;

export type LumiMood =
  | 'happy'
  | 'excited'
  | 'proud'
  | 'sleepy'
  | 'gentle_disappointed'
  | 'encouraging'
  | 'celebratory';

export type HandshapeId =
  | 'asl_a'
  | 'asl_b'
  | 'asl_c'
  | 'asl_d'
  | 'asl_e'
  | 'asl_f'
  | 'asl_g'
  | 'asl_h'
  | 'asl_i'
  | 'asl_j'
  | 'asl_k'
  | 'asl_l'
  | 'asl_m'
  | 'asl_n'
  | 'asl_o'
  | 'asl_p'
  | 'asl_q'
  | 'asl_r'
  | 'asl_s'
  | 'asl_t'
  | 'asl_u'
  | 'asl_v'
  | 'asl_w'
  | 'asl_x'
  | 'asl_y'
  | 'asl_z'
  | 'open_5'
  | 'flat_b'
  | 'point_1'
  | 'ily'
  | 'claw_5'
  | 'bent_v'
  | 'flat_o'
  | 'num_3'
  | 'num_6'
  | 'num_7'
  | 'num_8'
  | 'num_9';

export type PalmOrientation = 'outward' | 'inward' | 'upward' | 'downward' | 'sideways';

export type MovementPattern =
  | 'static'
  | 'wave_side'
  | 'forward_chin'
  | 'circle_chest'
  | 'nod_wrist'
  | 'double_tap'
  | 'arc_trace'
  | 'zigzag_trace'
  | 'twist_wrist'
  | 'upward_lift'
  | 'downward_drop'
  | 'shake_side'
  | 'cross_chest';

export type SignVerificationStatus = 'verified_reference' | 'educator_review_pending';

export interface VerifiedSign {
  id: string;
  gloss: string;
  english: string;
  category:
    | 'alphabet'
    | 'numbers'
    | 'greetings'
    | 'family'
    | 'everyday'
    | 'emotions'
    | 'grammar'
    | 'conversation'
    | 'advanced';
  unitNumber: number;
  handshapeId: HandshapeId;
  handCount: 1 | 2;
  palmOrientation: PalmOrientation;
  location: string;
  movement: string;
  movementPattern: MovementPattern;
  nonManualMarkers: string;
  explanation: string;
  grammarNote?: string;
  verificationStatus: SignVerificationStatus;
}

export type ExerciseType =
  | 'watch'
  | 'identify'
  | 'multiple_choice'
  | 'matching'
  | 'fingerspelling'
  | 'memory'
  | 'conversation'
  | 'visual_quiz';

export interface BaseExercise {
  id: string;
  type: ExerciseType;
  prompt: string;
}

export interface WatchExercise extends BaseExercise {
  type: 'watch';
  signId: string;
  highlightTip: string;
}

export interface ChoiceExercise extends BaseExercise {
  type: 'identify' | 'multiple_choice' | 'memory' | 'visual_quiz' | 'conversation';
  signId?: string;
  scenarioContext?: string;
  options: {
    id: string;
    label: string;
    sublabel?: string;
    signId?: string;
  }[];
  correctOptionId: string;
  explanation: string;
}

export interface MatchingExercise extends BaseExercise {
  type: 'matching';
  pairs: {
    id: string;
    signId: string;
    meaning: string;
  }[];
  explanation: string;
}

export interface FingerspellingExercise extends BaseExercise {
  type: 'fingerspelling';
  mode: 'decode' | 'spell';
  targetWord: string;
  hint: string;
  explanation: string;
}

export type LessonExercise =
  | WatchExercise
  | ChoiceExercise
  | MatchingExercise
  | FingerspellingExercise;

export interface Lesson {
  id: string;
  unitId: string;
  order: number;
  title: string;
  subtitle: string;
  durationMinutes: number;
  xpReward: number;
  introNote: string;
  targetSignIds: string[];
  exercises: LessonExercise[];
}

export interface CurriculumUnit {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  culturalNote: string;
  lessons: Lesson[];
}

export interface SignLanguageCourse {
  id: SignLanguageId;
  name: string;
  nativeName: string;
  region: string;
  status: 'active' | 'coming_soon';
  description: string;
  linguisticNote: string;
  units: CurriculumUnit[];
}

export interface AccessibilitySettings {
  theme: 'light' | 'dark';
  highContrast: boolean;
  textScale: 1 | 1.15 | 1.25;
  reducedMotion: boolean;
  alwaysShowCaptions: boolean;
}

export interface NotificationSettings {
  enabled: boolean;
  reminderTime: string;
  dailyGoalNudge: boolean;
  permissionStatus: 'default' | 'granted' | 'denied' | 'unsupported';
}

export interface PrivacySettings {
  showOnLeaderboard: boolean;
  shareMilestones: boolean;
}

export interface LearnerProfile {
  schemaVersion: 1;
  uid: string | null;
  displayName: string;
  email: string | null;
  avatarColor: string;
  motivation: MotivationOption | null;
  experienceLevel: ExperienceLevel | null;
  dailyGoalMinutes: DailyGoalMinutes;
  activeLanguageId: SignLanguageId;
  onboardingComplete: boolean;
  accessibility: AccessibilitySettings;
  notifications: NotificationSettings;
  privacy: PrivacySettings;
  createdAt: string;
  updatedAt: string;
}

export interface DailyActivityLog {
  date: string; // YYYY-MM-DD in local timezone
  xp: number;
  minutes: number;
  lessonsCompleted: number;
}

export interface SignMasteryRecord {
  signId: string;
  repetitions: number;
  easeFactor: number;
  intervalDays: number;
  nextReviewAt: number;
  correctCount: number;
  attemptCount: number;
  lastPracticedAt: number;
}

export interface SelfCheckSession {
  id: string;
  signId: string;
  date: string;
  checkedCriteria: string[];
  notes: string;
}

export interface LessonHistoryEntry {
  lessonId: string;
  lessonTitle: string;
  completedAt: string;
  accuracy: number;
  xpEarned: number;
  wasReview: boolean;
}

export interface LearnerProgress {
  totalXp: number;
  currentStreak: number;
  longestStreak: number;
  lastPracticeDate: string | null;
  streakFreezes: number;
  hearts: number;
  maxHearts: number;
  todayDate: string;
  todayMinutes: number;
  todayXp: number;
  totalMinutes: number;
  totalAnswers: number;
  correctAnswers: number;
  completedLessonIds: string[];
  unlockedBadgeIds: string[];
  weeklyActivity: DailyActivityLog[];
  signMastery: Record<string, SignMasteryRecord>;
  selfCheckSessions: SelfCheckSession[];
  lessonHistory: LessonHistoryEntry[];
  dailyChallengeCompletedDate: string | null;
  weeklyLessonsCompleted: number;
  weeklyChallengeWeekKey: string;
  migratedFromGuestAt: string | null;
}

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  category: 'milestone' | 'streak' | 'mastery' | 'practice';
  xpBonus: number;
}

export interface LearningGroup {
  id: string;
  name: string;
  focus: string;
  memberCount: number;
  weeklyGoal: string;
  isDemoData: boolean;
}

export interface CultureArticle {
  id: string;
  title: string;
  summary: string;
  readingMinutes: number;
  authorNote: string;
  keyTakeaways: string[];
}

export interface CommunityPost {
  id: string;
  authorName: string;
  authorRole: string;
  createdAt: string;
  message: string;
  milestoneTag?: string;
  kudosCount: number;
  isDemoData: boolean;
}

export interface SignovaAppState {
  profile: LearnerProfile;
  progress: LearnerProgress;
  joinedGroupIds: string[];
  kudoedPostIds: string[];
}

export interface SignRecognizerResult {
  available: boolean;
  confidence: number | null;
  feedbackMessage: string;
}

export interface SignRecognizerAdapter {
  readonly isModelAvailable: boolean;
  readonly modeLabel: string;
  evaluateFrame(targetSign: VerifiedSign): Promise<SignRecognizerResult>;
}
