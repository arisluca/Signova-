import type { CommunityPost, CultureArticle, LearningGroup } from '@/src/types/signova';

export const CULTURE_ARTICLES: CultureArticle[] = [
  {
    id: 'culture-not-english',
    title: 'Why ASL Is Not Signed English',
    summary:
      'American Sign Language has its own syntax, spatial grammar, and non-manual markers independent of spoken English.',
    readingMinutes: 3,
    authorNote: 'Signova Deaf Culture Editorial Guide',
    keyTakeaways: [
      'ASL frequently uses Topic-Comment word order rather than English Subject-Verb-Object.',
      'Eyebrow position, head tilt, and mouth morphemes carry essential grammatical meaning.',
      'Learning signs in context prevents awkward word-for-word translation.',
    ],
  },
  {
    id: 'culture-attention',
    title: 'Visual Attention & Respectful Etiquette',
    summary:
      'How to get a Deaf person’s attention naturally, maintain comfortable eye contact, and navigate Deaf space.',
    readingMinutes: 3,
    authorNote: 'Signova Community Guide',
    keyTakeaways: [
      'Use a gentle wave in peripheral vision or a light tap on the shoulder—never snap fingers or shout.',
      'Keep eye contact with the signer rather than looking solely at their hands.',
      'Ensure clear lighting without strong backlighting behind the signer.',
    ],
  },
  {
    id: 'culture-name-signs',
    title: 'Understanding Name Signs in Deaf Culture',
    summary:
      'Name signs are meaningful personal identifiers within the Deaf community and are traditionally given by Deaf people.',
    readingMinutes: 2,
    authorNote: 'Signova Cultural Reference',
    keyTakeaways: [
      'Beginners introduce themselves by fingerspelling their name clearly (e.g., M-A-Y-A).',
      'Never invent your own ASL name sign—wait until a Deaf community member shares one with you.',
      'Name signs follow specific handshape and location rules in ASL phonology.',
    ],
  },
];

export const LEARNING_GROUPS: LearningGroup[] = [
  {
    id: 'grp-asl-beginners',
    name: 'ASL Foundations Circle',
    focus: 'Alphabet, fingerspelling clarity, and everyday greetings',
    memberCount: 142,
    weeklyGoal: '3 lessons per week',
    isDemoData: true,
  },
  {
    id: 'grp-family-friends',
    name: 'Families & Allies Learning Together',
    focus: 'Home, family relationships, and supportive daily conversation',
    memberCount: 89,
    weeklyGoal: '10 minutes daily',
    isDemoData: true,
  },
  {
    id: 'grp-grammar-nmm',
    name: 'ASL Grammar & Facial Expression Lab',
    focus: 'Non-manual markers, WH-questions, and spatial storytelling',
    memberCount: 64,
    weeklyGoal: '2 mirror check-ins per week',
    isDemoData: true,
  },
];

export const DEMO_COMMUNITY_POSTS: CommunityPost[] = [
  {
    id: 'demo-post-1',
    authorName: 'Maya R.',
    authorRole: 'Learner · Unit 3',
    createdAt: 'Sample post · 2h ago',
    message:
      'Practised fingerspelling family names in the camera mirror today—slowing down helped my palm orientation stay steady.',
    milestoneTag: 'Completed Unit 1 Alphabet',
    kudosCount: 14,
    isDemoData: true,
  },
  {
    id: 'demo-post-2',
    authorName: 'Devon K.',
    authorRole: 'Deaf Educator Mentor (Sample)',
    createdAt: 'Sample post · 6h ago',
    message:
      'Tip for Unit 7 learners: remember to furrow your eyebrows on WH-questions like WHAT and WHERE. Facial grammar is part of the sign!',
    milestoneTag: 'ASL Grammar Tip',
    kudosCount: 29,
    isDemoData: true,
  },
  {
    id: 'demo-post-3',
    authorName: 'Elena T.',
    authorRole: 'Learner · 7-Day Streak',
    createdAt: 'Sample post · 1d ago',
    message:
      'Ten minutes before dinner every evening made signing THANK-YOU and PLEASE second nature for our whole household.',
    milestoneTag: '7-Day Dedication',
    kudosCount: 19,
    isDemoData: true,
  },
];

export const DEMO_LEADERBOARD_COHORT = [
  { id: 'peer-1', displayName: 'Maya R. (Sample)', level: 4, weeklyXp: 185 },
  { id: 'peer-2', displayName: 'Samir P. (Sample)', level: 3, weeklyXp: 140 },
  { id: 'peer-3', displayName: 'Elena T. (Sample)', level: 3, weeklyXp: 115 },
  { id: 'peer-4', displayName: 'Noah L. (Sample)', level: 2, weeklyXp: 70 },
];
