import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Heart,
  Info,
  Lock,
  Send,
  Shield,
  Trophy,
  Users,
} from 'lucide-react';
import {
  CULTURE_ARTICLES,
  DEMO_COMMUNITY_POSTS,
  DEMO_LEADERBOARD_COHORT,
  LEARNING_GROUPS,
} from '@/src/data/communityData';
import { WEEKLY_CHALLENGE } from '@/src/data/gamificationData';
import {
  createCommunityPost,
  fetchCommunityPosts,
  fetchLeaderboardEntries,
  toggleCommunityKudo,
} from '@/src/services/firebaseService';
import type { CommunityPost, LearnerProfile, LearnerProgress } from '@/src/types/signova';
import { calculateLevel } from '@/src/utils/gamificationEngine';

interface CommunityViewProps {
  profile: LearnerProfile;
  progress: LearnerProgress;
  joinedGroupIds: string[];
  kudoedPostIds: string[];
  firebaseConfigured: boolean;
  onToggleJoinGroup: (groupId: string) => void;
  onToggleLocalKudo: (postId: string) => void;
  onToggleLeaderboardOptIn: () => void;
  onSignInGoogle: () => Promise<void>;
}

export const CommunityView: React.FC<CommunityViewProps> = ({
  profile,
  progress,
  joinedGroupIds,
  kudoedPostIds,
  firebaseConfigured,
  onToggleJoinGroup,
  onToggleLocalKudo,
  onToggleLeaderboardOptIn,
  onSignInGoogle,
}) => {
  const [tab, setTab] = useState<'feed' | 'culture' | 'groups' | 'leaderboard'>('feed');
  const [livePosts, setLivePosts] = useState<CommunityPost[]>([]);
  const [liveBoard, setLiveBoard] = useState<
    { id: string; displayName: string; level: number; weeklyXp: number }[]
  >([]);
  const [postMessage, setPostMessage] = useState('');
  const [posting, setPosting] = useState(false);
  const [postError, setPostError] = useState<string | null>(null);
  const [selectedArticleId, setSelectedArticleId] = useState(CULTURE_ARTICLES[0].id);

  const isAuthenticated = Boolean(profile.uid && firebaseConfigured);

  useEffect(() => {
    if (!isAuthenticated) {
      setLivePosts([]);
      setLiveBoard([]);
      return;
    }

    let cancelled = false;
    void (async () => {
      try {
        const [posts, board] = await Promise.all([
          fetchCommunityPosts(),
          fetchLeaderboardEntries(),
        ]);
        if (!cancelled) {
          setLivePosts(posts);
          setLiveBoard(board);
        }
      } catch {
        // Handled cleanly; falls back to demonstration feed
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  const handlePublishPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated || !profile.uid) return;
    const trimmed = postMessage.trim();
    if (trimmed.length < 3) {
      setPostError('Write at least 3 characters to share encouragement.');
      return;
    }
    setPostError(null);
    setPosting(true);
    try {
      await createCommunityPost(
        profile.uid,
        profile.displayName,
        `Level ${calculateLevel(progress.totalXp)} Learner`,
        trimmed,
        progress.currentStreak > 0 ? `${progress.currentStreak}-Day Streak` : undefined
      );
      setPostMessage('');
      const refreshed = await fetchCommunityPosts();
      setLivePosts(refreshed);
    } catch {
      setPostError('Unable to publish right now. Please verify your connection.');
    } finally {
      setPosting(false);
    }
  };

  const handleKudo = async (post: CommunityPost) => {
    const already = kudoedPostIds.includes(post.id);
    onToggleLocalKudo(post.id);
    if (!post.isDemoData && isAuthenticated && profile.uid) {
      try {
        await toggleCommunityKudo(profile.uid, post.id, already);
        setLivePosts((prev) =>
          prev.map((p) =>
            p.id === post.id
              ? { ...p, kudosCount: Math.max(0, p.kudosCount + (already ? -1 : 1)) }
              : p
          )
        );
      } catch {
        // Revert optimistic local toggle on error
        onToggleLocalKudo(post.id);
      }
    }
  };

  const displayedPosts = isAuthenticated && livePosts.length > 0 ? livePosts : DEMO_COMMUNITY_POSTS;
  const userWeeklyXp = progress.weeklyActivity.reduce((s, d) => s + d.xp, 0);

  const combinedLeaderboard = isAuthenticated && liveBoard.length > 0
    ? liveBoard
    : [
        ...DEMO_LEADERBOARD_COHORT,
        ...(profile.privacy.showOnLeaderboard
          ? [
              {
                id: 'you',
                displayName: `${profile.displayName} (You)`,
                level: calculateLevel(progress.totalXp),
                weeklyXp: userWeeklyXp,
              },
            ]
          : []),
      ].sort((a, b) => b.weeklyXp - a.weeklyXp);

  const activeArticle =
    CULTURE_ARTICLES.find((a) => a.id === selectedArticleId) ?? CULTURE_ARTICLES[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Signova Community</h1>
          <p className="text-sm text-[var(--signova-muted)] mt-1">
            Deaf culture resources, supportive learning circles, and weekly challenges.
          </p>
        </div>

        <div className="inline-flex flex-wrap p-1 rounded-xl bg-[var(--signova-surface)] border border-[var(--signova-border)] self-start">
          {[
            { id: 'feed', label: 'Milestones' },
            { id: 'culture', label: 'Deaf Culture' },
            { id: 'groups', label: 'Groups' },
            { id: 'leaderboard', label: 'Challenges' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as typeof tab)}
              className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                tab === item.id
                  ? 'bg-[var(--signova-card)] text-[var(--signova-text)] shadow-sm'
                  : 'text-[var(--signova-muted)] hover:text-[var(--signova-text)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Clear Demo vs Live Auth Notice */}
      {!isAuthenticated && (
        <div className="rounded-2xl border border-[var(--signova-border)] bg-[var(--signova-surface)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-[var(--signova-primary)] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold">
                Viewing Demonstration Community Content (Guest Mode)
              </p>
              <p className="text-xs text-[var(--signova-muted)] mt-0.5">
                Public posting requires verified Google Sign-In so community spaces stay moderated and safe. Deaf culture guides and local group tracking work immediately.
              </p>
            </div>
          </div>
          {firebaseConfigured && (
            <button
              type="button"
              onClick={() => void onSignInGoogle()}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[var(--signova-primary)] text-white text-xs font-semibold whitespace-nowrap shrink-0"
            >
              Sign in to Participate
            </button>
          )}
        </div>
      )}

      {/* MILESTONE FEED */}
      {tab === 'feed' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-4">
            {/* Authenticated Composer */}
            <form
              onSubmit={(e) => void handlePublishPost(e)}
              className="bg-[var(--signova-card)] border border-[var(--signova-border)] rounded-3xl p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-base">Share Encouragement or Milestone</h2>
                {!isAuthenticated && (
                  <span className="text-xs text-[var(--signova-muted)] inline-flex items-center gap-1">
                    <Lock className="w-3.5 h-3.5" />
                    Sign in required
                  </span>
                )}
              </div>

              <textarea
                rows={2}
                maxLength={280}
                disabled={!isAuthenticated}
                value={postMessage}
                onChange={(e) => setPostMessage(e.target.value)}
                placeholder={
                  isAuthenticated
                    ? 'Share a sign you mastered today or encourage fellow learners...'
                    : 'Sign in with Google to post to the live community feed.'
                }
                className="w-full p-3 rounded-xl bg-[var(--signova-bg)] border border-[var(--signova-border)] text-sm disabled:opacity-60 focus:border-[var(--signova-primary)] focus:outline-none"
              />

              {postError && <p className="text-xs text-[var(--signova-coral)]">{postError}</p>}

              <div className="flex items-center justify-between">
                <span className="font-mono-num text-[11px] text-[var(--signova-muted)]">
                  {postMessage.length}/280
                </span>
                <button
                  type="submit"
                  disabled={!isAuthenticated || posting || postMessage.trim().length < 3}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-[var(--signova-primary)] hover:bg-[var(--signova-primary-hover)] disabled:opacity-45 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{posting ? 'Posting...' : 'Share Post'}</span>
                </button>
              </div>
            </form>

            {/* Posts */}
            <div className="space-y-3">
              {displayedPosts.map((post) => {
                const kudoed = kudoedPostIds.includes(post.id);
                return (
                  <article
                    key={post.id}
                    className="bg-[var(--signova-card)] border border-[var(--signova-border)] rounded-3xl p-5 space-y-3"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <div>
                        <p className="font-semibold text-sm">{post.authorName}</p>
                        <p className="text-xs text-[var(--signova-muted)]">
                          {post.authorRole} · {post.createdAt}
                        </p>
                      </div>
                      {post.milestoneTag && (
                        <span className="text-xs font-semibold text-[var(--signova-primary)]">
                          {post.milestoneTag}
                        </span>
                      )}
                    </div>

                    <p className="text-sm leading-relaxed">{post.message}</p>

                    <div className="pt-2 border-t border-[var(--signova-border)] flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => void handleKudo(post)}
                        className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                          kudoed
                            ? 'border-[var(--signova-coral)] bg-[var(--signova-coral)]/10 text-[var(--signova-coral)]'
                            : 'border-[var(--signova-border)] bg-[var(--signova-bg)] hover:border-[var(--signova-coral)]'
                        }`}
                      >
                        <Heart className={`w-3.5 h-3.5 ${kudoed ? 'fill-current' : ''}`} />
                        <span>Cheer ({post.kudosCount + (post.isDemoData && kudoed ? 1 : 0)})</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Weekly Challenge Summary */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-[var(--signova-card)] border border-[var(--signova-border)] rounded-3xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-[var(--signova-ochre)]">
                <Trophy className="w-5 h-5" />
                <h2 className="font-display text-lg font-bold text-[var(--signova-text)]">
                  {WEEKLY_CHALLENGE.title}
                </h2>
              </div>
              <p className="text-sm text-[var(--signova-muted)]">{WEEKLY_CHALLENGE.description}</p>
              <div>
                <div className="flex justify-between text-xs font-mono-num mb-1.5">
                  <span>Your Progress</span>
                  <span>
                    {Math.min(WEEKLY_CHALLENGE.targetCount, progress.weeklyLessonsCompleted)} /{' '}
                    {WEEKLY_CHALLENGE.targetCount} lessons
                  </span>
                </div>
                <div className="h-3 rounded-full bg-[var(--signova-surface)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--signova-primary)] rounded-full transition-all"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.round(
                          (progress.weeklyLessonsCompleted / WEEKLY_CHALLENGE.targetCount) * 100
                        )
                      )}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="bg-[var(--signova-card)] border border-[var(--signova-border)] rounded-3xl p-6 space-y-3">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-[var(--signova-primary)]" />
                <h3 className="font-display font-bold text-base">Community Respect Charter</h3>
              </div>
              <p className="text-xs text-[var(--signova-muted)] leading-relaxed">
                Signova welcomes Deaf, hard-of-hearing, and hearing learners as equal contributors. Deaf culture thrives on mutual respect, visual clarity, and patience.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* DEAF CULTURE & RESOURCES */}
      {tab === 'culture' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-3">
            {CULTURE_ARTICLES.map((art) => {
              const selected = art.id === activeArticle.id;
              return (
                <button
                  key={art.id}
                  type="button"
                  onClick={() => setSelectedArticleId(art.id)}
                  className={`w-full text-left p-5 rounded-3xl border transition-colors ${
                    selected
                      ? 'border-2 border-[var(--signova-primary)] bg-[var(--signova-card)]'
                      : 'border-[var(--signova-border)] bg-[var(--signova-card)] hover:border-[var(--signova-primary)]'
                  }`}
                >
                  <p className="text-xs text-[var(--signova-muted)] font-mono-num">
                    {art.readingMinutes} min read · {art.authorNote}
                  </p>
                  <h2 className="font-display font-bold text-base mt-1">{art.title}</h2>
                  <p className="text-xs text-[var(--signova-muted)] mt-1 leading-relaxed">
                    {art.summary}
                  </p>
                </button>
              );
            })}
          </div>

          <article className="lg:col-span-7 bg-[var(--signova-card)] border border-[var(--signova-border)] rounded-3xl p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2 text-xs text-[var(--signova-primary)] font-semibold">
              <BookOpen className="w-4 h-4" />
              <span>{activeArticle.authorNote}</span>
            </div>
            <h2 className="font-display text-2xl font-bold">{activeArticle.title}</h2>
            <p className="text-sm text-[var(--signova-muted)] leading-relaxed">
              {activeArticle.summary}
            </p>
            <div className="pt-4 border-t border-[var(--signova-border)] space-y-3">
              <h3 className="font-display font-bold text-sm">Key Cultural Takeaways</h3>
              <ul className="space-y-2.5 text-sm">
                {activeArticle.keyTakeaways.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="font-mono-num text-xs font-bold text-[var(--signova-primary)] mt-1">
                      0{idx + 1}.
                    </span>
                    <span className="leading-relaxed">{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        </div>
      )}

      {/* LEARNING GROUPS */}
      {tab === 'groups' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {LEARNING_GROUPS.map((grp) => {
            const joined = joinedGroupIds.includes(grp.id);
            return (
              <div
                key={grp.id}
                className="bg-[var(--signova-card)] border border-[var(--signova-border)] rounded-3xl p-6 flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-[var(--signova-muted)]">
                    <span className="inline-flex items-center gap-1 font-mono-num">
                      <Users className="w-3.5 h-3.5" />
                      {grp.memberCount} members
                    </span>
                    <span>Demo Circle</span>
                  </div>
                  <h2 className="font-display text-lg font-bold mt-2">{grp.name}</h2>
                  <p className="text-sm text-[var(--signova-muted)] mt-1.5 leading-relaxed">
                    {grp.focus}
                  </p>
                  <p className="text-xs font-semibold text-[var(--signova-primary)] mt-3">
                    Goal: {grp.weeklyGoal}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleJoinGroup(grp.id)}
                  className={`w-full min-h-[44px] rounded-xl font-semibold text-xs transition-colors ${
                    joined
                      ? 'bg-[var(--signova-surface)] border border-[var(--signova-primary)] text-[var(--signova-primary)]'
                      : 'bg-[var(--signova-primary)] text-white hover:bg-[var(--signova-primary-hover)]'
                  }`}
                >
                  {joined ? 'Joined Circle' : 'Join Circle'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* WEEKLY LEADERBOARD & PRIVACY OPT-IN */}
      {tab === 'leaderboard' && (
        <div className="max-w-2xl bg-[var(--signova-card)] border border-[var(--signova-border)] rounded-3xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--signova-border)]">
            <div>
              <h2 className="font-display text-xl font-bold">Weekly XP Cohort</h2>
              <p className="text-xs text-[var(--signova-muted)] mt-0.5">
                {isAuthenticated && liveBoard.length > 0
                  ? 'Live opt-in Signova learners'
                  : 'Sample peer cohort shown alongside your opt-in score'}
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleLeaderboardOptIn}
              className="min-h-[40px] px-3.5 rounded-xl border border-[var(--signova-border)] bg-[var(--signova-surface)] text-xs font-semibold whitespace-nowrap"
            >
              {profile.privacy.showOnLeaderboard ? 'Visible (Click to Hide)' : 'Hidden (Click to Opt In)'}
            </button>
          </div>

          <div className="divide-y divide-[var(--signova-border)]">
            {combinedLeaderboard.map((entry, idx) => (
              <div key={entry.id} className="py-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="font-mono-num text-sm font-bold w-6 text-[var(--signova-muted)]">
                    #{idx + 1}
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{entry.displayName}</p>
                    <p className="text-xs text-[var(--signova-muted)] font-mono-num">
                      Level {entry.level}
                    </p>
                  </div>
                </div>
                <span className="font-mono-num text-sm font-bold text-[var(--signova-primary)]">
                  {entry.weeklyXp} XP
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
