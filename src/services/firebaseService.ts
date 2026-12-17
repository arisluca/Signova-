import { initializeApp, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type Auth,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
  type Firestore,
} from 'firebase/firestore';
import type {
  CommunityPost,
  LearnerProfile,
  LearnerProgress,
  SignMasteryRecord,
  SignovaAppState,
} from '@/src/types/signova';
import { calculateLevel } from '@/src/utils/gamificationEngine';
import { createDefaultAppState } from '@/src/utils/localPersistence';

interface FirebaseConfigShape {
  apiKey?: string;
  authDomain?: string;
  projectId?: string;
  firestoreDatabaseId?: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId?: string;
}

function resolveFirebaseConfig(): FirebaseConfigShape | null {
  const envApiKey = import.meta.env.VITE_FIREBASE_API_KEY?.trim();
  const envProjectId = import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim();

  if (envApiKey && envProjectId && envProjectId !== 'remixed-project-id') {
    return {
      apiKey: envApiKey,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() || `${envProjectId}.firebaseapp.com`,
      projectId: envProjectId,
      firestoreDatabaseId: import.meta.env.VITE_FIREBASE_DATABASE_ID?.trim() || undefined,
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim() || undefined,
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() || undefined,
      appId: import.meta.env.VITE_FIREBASE_APP_ID?.trim() || undefined,
    };
  }

  // Optional local config fallback (ignored by Git via .gitignore)
  const localModules = import.meta.glob<{ default: FirebaseConfigShape }>(
    '/firebase-applet-config.json',
    { eager: true }
  );
  const localConfig = localModules['/firebase-applet-config.json']?.default;
  if (
    localConfig &&
    localConfig.projectId &&
    localConfig.projectId !== 'remixed-project-id' &&
    localConfig.apiKey
  ) {
    return localConfig;
  }

  return null;
}

const firebaseConfig = resolveFirebaseConfig();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export const isFirebaseConfigured = Boolean(
  firebaseConfig?.projectId && firebaseConfig?.apiKey
);

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;

if (isFirebaseConfigured && firebaseConfig) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = firebaseConfig.firestoreDatabaseId
    ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
    : getFirestore(app);
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const currentUser = auth?.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid,
      email: currentUser?.email,
      emailVerified: currentUser?.emailVerified,
      isAnonymous: currentUser?.isAnonymous,
      tenantId: currentUser?.tenantId,
      providerInfo:
        currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) ?? [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  if (!db) return;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export function subscribeToAuth(
  callback: (user: User | null) => void
): () => void {
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}

export async function signInWithGoogle(): Promise<User | null> {
  if (!auth) {
    throw new Error('Firebase is not configured in this environment.');
  }
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(auth, provider);
  return cred.user;
}

export async function signOutAccount(): Promise<void> {
  if (!auth) return;
  await signOut(auth);
}

export async function loadCloudAppState(uid: string): Promise<SignovaAppState | null> {
  if (!db) return null;
  const profilePath = `users/${uid}`;
  const progressPath = `users/${uid}/progress/summary`;
  const privatePath = `users/${uid}/private/account`;
  const masteryPath = `users/${uid}/signMastery`;

  try {
    const [profileSnap, progressSnap, privateSnap, masterySnap] = await Promise.all([
      getDoc(doc(db, 'users', uid)),
      getDoc(doc(db, 'users', uid, 'progress', 'summary')),
      getDoc(doc(db, 'users', uid, 'private', 'account')),
      getDocs(query(collection(db, 'users', uid, 'signMastery'), limit(100))),
    ]);

    if (!profileSnap.exists() && !progressSnap.exists()) {
      return null;
    }

    const defaults = createDefaultAppState();
    const pData = (profileSnap.data() ?? {}) as Partial<LearnerProfile> & {
      joinedGroupIds?: string[];
      kudoedPostIds?: string[];
    };
    const privData = (privateSnap.data() ?? {}) as { email?: string | null };
    const progData = (progressSnap.data() ?? {}) as Partial<LearnerProgress>;

    const signMastery: Record<string, SignMasteryRecord> = {};
    masterySnap.forEach((docSnap) => {
      const m = docSnap.data() as SignMasteryRecord;
      if (m.signId) {
        signMastery[m.signId] = m;
      }
    });

    return {
      profile: {
        ...defaults.profile,
        ...pData,
        uid,
        email: privData.email ?? null,
        accessibility: {
          ...defaults.profile.accessibility,
          ...(pData.accessibility ?? {}),
        },
        notifications: {
          ...defaults.profile.notifications,
          ...(pData.notifications ?? {}),
        },
        privacy: {
          ...defaults.profile.privacy,
          ...(pData.privacy ?? {}),
        },
      },
      progress: {
        ...defaults.progress,
        ...progData,
        signMastery,
      },
      joinedGroupIds: Array.isArray(pData.joinedGroupIds)
        ? pData.joinedGroupIds
        : defaults.joinedGroupIds,
      kudoedPostIds: Array.isArray(pData.kudoedPostIds)
        ? pData.kudoedPostIds
        : defaults.kudoedPostIds,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `${profilePath} | ${progressPath} | ${privatePath} | ${masteryPath}`);
  }
}

export async function saveCloudAppState(
  uid: string,
  state: SignovaAppState
): Promise<void> {
  if (!db) return;
  const profilePath = `users/${uid}`;
  const batch = writeBatch(db);

  try {
    const cleanProfile = {
      uid,
      schemaVersion: 1,
      displayName: (state.profile.displayName || 'Signova Learner').slice(0, 40),
      avatarColor: (state.profile.avatarColor || '#059669').slice(0, 16),
      motivation: state.profile.motivation ?? null,
      experienceLevel: state.profile.experienceLevel ?? null,
      dailyGoalMinutes: state.profile.dailyGoalMinutes,
      activeLanguageId: state.profile.activeLanguageId,
      onboardingComplete: Boolean(state.profile.onboardingComplete),
      accessibility: state.profile.accessibility,
      notifications: state.profile.notifications,
      privacy: state.profile.privacy,
      joinedGroupIds: state.joinedGroupIds.slice(0, 20),
      kudoedPostIds: state.kudoedPostIds.slice(0, 100),
      createdAt: state.profile.createdAt,
      updatedAt: new Date().toISOString(),
      serverUpdatedAt: serverTimestamp(),
    };

    batch.set(doc(db, 'users', uid), cleanProfile);

    batch.set(doc(db, 'users', uid, 'private', 'account'), {
      uid,
      email: state.profile.email ?? null,
      serverUpdatedAt: serverTimestamp(),
    });

    const cleanProgress = {
      uid,
      totalXp: state.progress.totalXp,
      currentStreak: state.progress.currentStreak,
      longestStreak: state.progress.longestStreak,
      lastPracticeDate: state.progress.lastPracticeDate,
      streakFreezes: state.progress.streakFreezes,
      hearts: state.progress.hearts,
      maxHearts: state.progress.maxHearts,
      todayDate: state.progress.todayDate,
      todayMinutes: state.progress.todayMinutes,
      todayXp: state.progress.todayXp,
      totalMinutes: state.progress.totalMinutes,
      totalAnswers: state.progress.totalAnswers,
      correctAnswers: state.progress.correctAnswers,
      completedLessonIds: state.progress.completedLessonIds.slice(0, 100),
      unlockedBadgeIds: state.progress.unlockedBadgeIds.slice(0, 50),
      weeklyActivity: state.progress.weeklyActivity.slice(0, 14),
      selfCheckSessions: state.progress.selfCheckSessions.slice(0, 50),
      lessonHistory: state.progress.lessonHistory.slice(0, 50),
      dailyChallengeCompletedDate: state.progress.dailyChallengeCompletedDate,
      weeklyLessonsCompleted: state.progress.weeklyLessonsCompleted,
      weeklyChallengeWeekKey: state.progress.weeklyChallengeWeekKey,
      migratedFromGuestAt: state.progress.migratedFromGuestAt,
      serverUpdatedAt: serverTimestamp(),
    };

    batch.set(doc(db, 'users', uid, 'progress', 'summary'), cleanProgress);

    // Sync mastery records (bounded batch)
    const masteryEntries = Object.values(state.progress.signMastery).slice(0, 60);
    for (const rec of masteryEntries) {
      batch.set(doc(db, 'users', uid, 'signMastery', rec.signId), {
        uid,
        signId: rec.signId,
        repetitions: rec.repetitions,
        easeFactor: rec.easeFactor,
        intervalDays: rec.intervalDays,
        nextReviewAt: rec.nextReviewAt,
        correctCount: rec.correctCount,
        attemptCount: rec.attemptCount,
        lastPracticedAt: rec.lastPracticedAt,
      });
    }

    // Opt-in public leaderboard summary (no PII)
    if (state.profile.privacy.showOnLeaderboard) {
      const weeklyXp = state.progress.weeklyActivity.reduce((sum, d) => sum + d.xp, 0);
      batch.set(doc(db, 'leaderboard', uid), {
        uid,
        displayName: cleanProfile.displayName,
        level: calculateLevel(state.progress.totalXp),
        weeklyXp,
        serverUpdatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, profilePath);
  }
}

export async function fetchCommunityPosts(): Promise<CommunityPost[]> {
  if (!db || !auth?.currentUser) return [];
  const path = 'communityPosts';
  try {
    const q = query(
      collection(db, path),
      orderBy('createdAt', 'desc'),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        authorName: String(d.authorName ?? 'Signova Learner'),
        authorRole: String(d.authorRole ?? 'Community Member'),
        createdAt: 'Shared in Signova Community',
        message: String(d.message ?? ''),
        milestoneTag: d.milestoneTag ? String(d.milestoneTag) : undefined,
        kudosCount: Number(d.kudosCount ?? 0),
        isDemoData: false,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createCommunityPost(
  uid: string,
  authorName: string,
  authorRole: string,
  message: string,
  milestoneTag?: string
): Promise<string> {
  if (!db) throw new Error('Firebase is not configured.');
  const postId = `post-${Date.now()}-${uid.slice(0, 6)}`;
  const path = `communityPosts/${postId}`;
  try {
    await setDoc(doc(db, 'communityPosts', postId), {
      authorId: uid,
      authorName: authorName.slice(0, 40),
      authorRole: authorRole.slice(0, 60),
      message: message.trim().slice(0, 280),
      milestoneTag: milestoneTag ? milestoneTag.slice(0, 60) : null,
      kudosCount: 0,
      createdAt: serverTimestamp(),
    });
    return postId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleCommunityKudo(
  uid: string,
  postId: string,
  currentlyKudoed: boolean
): Promise<void> {
  if (!db) return;
  const path = `communityPosts/${postId}/kudos/${uid}`;
  const batch = writeBatch(db);
  try {
    const postRef = doc(db, 'communityPosts', postId);
    const kudoRef = doc(db, 'communityPosts', postId, 'kudos', uid);

    if (currentlyKudoed) {
      batch.delete(kudoRef);
      batch.update(postRef, { kudosCount: increment(-1) });
    } else {
      batch.set(kudoRef, {
        uid,
        postId,
        createdAt: serverTimestamp(),
      });
      batch.update(postRef, { kudosCount: increment(1) });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchLeaderboardEntries(): Promise<
  { id: string; displayName: string; level: number; weeklyXp: number }[]
> {
  if (!db || !auth?.currentUser) return [];
  const path = 'leaderboard';
  try {
    const q = query(
      collection(db, path),
      orderBy('weeklyXp', 'desc'),
      limit(15)
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        displayName: String(d.displayName ?? 'Learner'),
        level: Number(d.level ?? 1),
        weeklyXp: Number(d.weeklyXp ?? 0),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
