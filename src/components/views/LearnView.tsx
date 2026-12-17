import React, { useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, Globe2, Play, Search } from 'lucide-react';
import { SignVisualDiagram } from '@/src/components/asl/SignVisualDiagram';
import { ASL_UNITS, SIGN_LANGUAGE_COURSES } from '@/src/data/aslCurriculum';
import { ASL_SIGN_LIST } from '@/src/data/aslSigns';
import type { Lesson, SignLanguageId, VerifiedSign } from '@/src/types/signova';

interface LearnViewProps {
  activeLanguageId: SignLanguageId;
  completedLessonIds: string[];
  onStartLesson: (lesson: Lesson) => void;
}

const CATEGORIES: { id: 'all' | VerifiedSign['category']; label: string }[] = [
  { id: 'all', label: 'All Signs' },
  { id: 'alphabet', label: 'Alphabet' },
  { id: 'numbers', label: 'Numbers' },
  { id: 'greetings', label: 'Greetings' },
  { id: 'family', label: 'Family' },
  { id: 'everyday', label: 'Everyday' },
  { id: 'emotions', label: 'Emotions' },
  { id: 'grammar', label: 'Grammar' },
];

export const LearnView: React.FC<LearnViewProps> = ({
  activeLanguageId,
  completedLessonIds,
  onStartLesson,
}) => {
  const [subView, setSubView] = useState<'curriculum' | 'dictionary' | 'languages'>('curriculum');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | VerifiedSign['category']>('all');
  const [selectedSign, setSelectedSign] = useState<VerifiedSign>(ASL_SIGN_LIST[0]);

  const filteredSigns = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ASL_SIGN_LIST.filter((s) => {
      const matchesCat = categoryFilter === 'all' || s.category === categoryFilter;
      const matchesText =
        !q ||
        s.english.toLowerCase().includes(q) ||
        s.gloss.toLowerCase().includes(q) ||
        s.explanation.toLowerCase().includes(q);
      return matchesCat && matchesText;
    });
  }, [searchQuery, categoryFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">ASL Curriculum & Library</h1>
          <p className="text-sm text-[var(--signova-muted)] mt-1">
            Nine progressive units grounded in verified ASL handshape, orientation, location, and facial grammar.
          </p>
        </div>

        {/* Segmented Control */}
        <div className="inline-flex p-1 rounded-xl bg-[var(--signova-surface)] border border-[var(--signova-border)] self-start">
          <button
            type="button"
            onClick={() => setSubView('curriculum')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              subView === 'curriculum'
                ? 'bg-[var(--signova-card)] text-[var(--signova-text)] shadow-sm'
                : 'text-[var(--signova-muted)] hover:text-[var(--signova-text)]'
            }`}
          >
            9-Unit Curriculum
          </button>
          <button
            type="button"
            onClick={() => setSubView('dictionary')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              subView === 'dictionary'
                ? 'bg-[var(--signova-card)] text-[var(--signova-text)] shadow-sm'
                : 'text-[var(--signova-muted)] hover:text-[var(--signova-text)]'
            }`}
          >
            Sign Reference ({ASL_SIGN_LIST.length})
          </button>
          <button
            type="button"
            onClick={() => setSubView('languages')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              subView === 'languages'
                ? 'bg-[var(--signova-card)] text-[var(--signova-text)] shadow-sm'
                : 'text-[var(--signova-muted)] hover:text-[var(--signova-text)]'
            }`}
          >
            Sign Languages
          </button>
        </div>
      </div>

      {/* CURRICULUM TAB */}
      {subView === 'curriculum' && (
        <div className="space-y-6">
          {ASL_UNITS.map((unit) => {
            const doneCount = unit.lessons.filter((l) =>
              completedLessonIds.includes(l.id)
            ).length;
            return (
              <section
                key={unit.id}
                className="bg-[var(--signova-card)] border border-[var(--signova-border)] rounded-3xl p-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[var(--signova-border)]">
                  <div>
                    <h2 className="font-display text-xl font-bold">{unit.title}</h2>
                    <p className="text-sm text-[var(--signova-muted)] mt-0.5">{unit.subtitle}</p>
                  </div>
                  <span className="font-mono-num text-xs font-semibold text-[var(--signova-primary)] shrink-0">
                    {doneCount} / {unit.lessons.length} Lessons Completed
                  </span>
                </div>

                <p className="text-xs text-[var(--signova-muted)] mt-3 mb-4 leading-relaxed">
                  <strong className="text-[var(--signova-text)]">Cultural & Grammar Context:</strong>{' '}
                  {unit.culturalNote}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {unit.lessons.map((lesson) => {
                    const isDone = completedLessonIds.includes(lesson.id);
                    return (
                      <div
                        key={lesson.id}
                        className="rounded-2xl border border-[var(--signova-border)] bg-[var(--signova-bg)] p-4 flex flex-col justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 text-xs text-[var(--signova-muted)]">
                            <span className="font-mono-num">
                              {lesson.durationMinutes} min · +{lesson.xpReward} XP
                            </span>
                            {isDone && (
                              <span className="inline-flex items-center gap-1 text-[var(--signova-primary)] font-semibold">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Done
                              </span>
                            )}
                          </div>
                          <h3 className="font-display font-bold text-base mt-1.5">
                            {lesson.title}
                          </h3>
                          <p className="text-xs text-[var(--signova-muted)] mt-1">
                            {lesson.subtitle}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onStartLesson(lesson)}
                          className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-[var(--signova-primary)] hover:bg-[var(--signova-primary-hover)] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>{isDone ? 'Review Lesson' : 'Start Lesson'}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* SIGN REFERENCE DICTIONARY TAB */}
      {subView === 'dictionary' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-[var(--signova-card)] border border-[var(--signova-border)] rounded-3xl p-5 space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 text-[var(--signova-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ASL signs (e.g. Thank you, M, 3, Happy)..."
                aria-label="Search ASL sign library"
                className="w-full min-h-[44px] pl-10 pr-4 rounded-xl bg-[var(--signova-bg)] border border-[var(--signova-border)] text-sm focus:border-[var(--signova-primary)] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryFilter(cat.id)}
                  className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                    categoryFilter === cat.id
                      ? 'bg-[var(--signova-primary)] text-white'
                      : 'bg-[var(--signova-surface)] text-[var(--signova-muted)] hover:text-[var(--signova-text)]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="max-h-[460px] overflow-y-auto divide-y divide-[var(--signova-border)] pr-1">
              {filteredSigns.length === 0 ? (
                <p className="py-8 text-center text-sm text-[var(--signova-muted)]">
                  No signs matched “{searchQuery}”.
                </p>
              ) : (
                filteredSigns.map((sign) => {
                  const active = selectedSign.id === sign.id;
                  return (
                    <button
                      key={sign.id}
                      type="button"
                      onClick={() => setSelectedSign(sign)}
                      className={`w-full min-h-[54px] py-3 px-3 text-left flex items-center justify-between gap-3 rounded-xl transition-colors ${
                        active
                          ? 'bg-[var(--signova-primary)]/10 text-[var(--signova-primary)]'
                          : 'hover:bg-[var(--signova-surface)]'
                      }`}
                    >
                      <div>
                        <p className="font-semibold text-sm">{sign.english}</p>
                        <p className="text-xs text-[var(--signova-muted)] font-mono-num">
                          GLOSS: {sign.gloss} · Unit {sign.unitNumber}
                        </p>
                      </div>
                      <BookOpen className="w-4 h-4 shrink-0 opacity-60" />
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className="lg:col-span-7 lg:sticky lg:top-24">
            <SignVisualDiagram sign={selectedSign} />
          </div>
        </div>
      )}

      {/* FUTURE SIGN LANGUAGE ARCHITECTURE TAB */}
      {subView === 'languages' && (
        <div className="space-y-4">
          <div className="p-5 rounded-3xl bg-[var(--signova-surface)] border border-[var(--signova-border)]">
            <div className="flex items-start gap-3">
              <Globe2 className="w-5 h-5 text-[var(--signova-primary)] mt-0.5 shrink-0" />
              <p className="text-sm leading-relaxed">
                Sign languages are independent natural languages—not universal gestures. Signova launches with American Sign Language (ASL) and is architected so each national sign language receives its own verified vocabulary, grammar, and Deaf-educator curriculum.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SIGN_LANGUAGE_COURSES.map((course) => {
              const isActive = course.id === activeLanguageId && course.status === 'active';
              return (
                <div
                  key={course.id}
                  className={`rounded-3xl border p-6 ${
                    isActive
                      ? 'border-2 border-[var(--signova-primary)] bg-[var(--signova-card)]'
                      : 'border-[var(--signova-border)] bg-[var(--signova-card)]'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="font-display text-lg font-bold">
                      {course.name} ({course.nativeName})
                    </h2>
                    <span
                      className={`text-xs font-semibold ${
                        course.status === 'active'
                          ? 'text-[var(--signova-primary)]'
                          : 'text-[var(--signova-muted)]'
                      }`}
                    >
                      {course.status === 'active' ? 'Active Course' : 'Planned Curriculum'}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--signova-muted)] mt-1">{course.region}</p>
                  <p className="text-sm mt-3 leading-relaxed">{course.description}</p>
                  <p className="text-xs text-[var(--signova-muted)] mt-3 pt-3 border-t border-[var(--signova-border)]">
                    {course.linguisticNote}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
