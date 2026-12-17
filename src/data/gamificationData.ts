import type { BadgeDefinition } from '@/src/types/signova';

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: 'first_sign',
    title: 'First Connection',
    description: 'Complete your very first ASL lesson.',
    category: 'milestone',
    xpBonus: 15,
  },
  {
    id: 'alphabet_explorer',
    title: 'Alphabet Explorer',
    description: 'Complete 3 lessons across the ASL curriculum.',
    category: 'milestone',
    xpBonus: 25,
  },
  {
    id: 'three_day_spark',
    title: '3-Day Rhythm',
    description: 'Practise ASL for 3 days in a row.',
    category: 'streak',
    xpBonus: 25,
  },
  {
    id: 'seven_day_flame',
    title: '7-Day Dedication',
    description: 'Maintain a 7-day learning streak and earn a Streak Freeze.',
    category: 'streak',
    xpBonus: 50,
  },
  {
    id: 'daily_goal_keeper',
    title: 'Goal Keeper',
    description: 'Meet your daily minute goal.',
    category: 'practice',
    xpBonus: 20,
  },
  {
    id: 'mirror_starter',
    title: 'Mirror Check',
    description: 'Complete a guided self-check in the Practice Studio.',
    category: 'practice',
    xpBonus: 20,
  },
  {
    id: 'sign_collector',
    title: '15 Signs Practised',
    description: 'Build spaced-repetition memory for 15 distinct signs.',
    category: 'mastery',
    xpBonus: 35,
  },
  {
    id: 'conversation_starter',
    title: '6 Lessons Strong',
    description: 'Complete 6 lessons across multiple ASL units.',
    category: 'milestone',
    xpBonus: 40,
  },
  {
    id: 'xp_250',
    title: '250 XP Milestone',
    description: 'Earn 250 total XP through interactive lessons.',
    category: 'mastery',
    xpBonus: 30,
  },
  {
    id: 'curriculum_climber',
    title: '10-Lesson Pathfinder',
    description: 'Complete 10 lessons on your ASL journey.',
    category: 'milestone',
    xpBonus: 60,
  },
];

export const WEEKLY_CHALLENGE = {
  id: 'weekly-5-lessons',
  title: 'Weekly Habit: 5 Lessons',
  description: 'Complete 5 ASL lessons or review sessions this week.',
  targetCount: 5,
};

export const DAILY_CHALLENGE = {
  id: 'daily-accuracy-80',
  title: 'Daily Focus: Precision Signer',
  description: 'Finish any lesson today with at least 80% accuracy.',
};
