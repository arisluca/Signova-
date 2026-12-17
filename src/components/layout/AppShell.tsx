import React from 'react';
import {
  BookOpen,
  Camera,
  Home,
  Moon,
  Sun,
  User,
  Users,
} from 'lucide-react';
import type { NavTab } from '@/src/types/signova';

interface AppShellProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  reminderBanner: string | null;
  onDismissReminder: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'HOME', icon: Home },
  { id: 'learn', label: 'LEARN', icon: BookOpen },
  { id: 'practice', label: 'PRACTICE', icon: Camera },
  { id: 'community', label: 'COMMUNITY', icon: Users },
  { id: 'profile', label: 'PROFILE', icon: User },
];

export const AppShell: React.FC<AppShellProps> = ({
  activeTab,
  onSelectTab,
  theme,
  onToggleTheme,
  reminderBanner,
  onDismissReminder,
  children,
}) => {
  return (
    <div className="min-h-screen bg-[var(--signova-bg)] text-[var(--signova-text)] flex flex-col">
      {/* Desktop & Mobile Top Navigation Bar (Strict 3-Zone Contract) */}
      <header className="sticky top-0 z-30 h-14 md:h-16 bg-[var(--signova-bg)]/95 backdrop-blur-md border-b border-[var(--signova-border)]">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => onSelectTab('home')}
            className="font-display text-xl font-extrabold tracking-tight text-[var(--signova-primary)] whitespace-nowrap shrink-0"
          >
            Signova
          </button>

          {/* Zone 2: Desktop 5-Link Navigation */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`min-h-[44px] px-1 text-xs font-semibold tracking-wide transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    active
                      ? 'text-[var(--signova-primary)] border-[var(--signova-primary)]'
                      : 'text-[var(--signova-muted)] border-transparent hover:text-[var(--signova-text)]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Quick Action (Theme Switch) */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              className="min-h-[44px] min-w-[44px] px-3 rounded-xl border border-[var(--signova-border)] bg-[var(--signova-surface)] hover:border-[var(--signova-primary)] text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="w-4 h-4" />
                  <span className="hidden sm:inline">Dark</span>
                </>
              ) : (
                <>
                  <Sun className="w-4 h-4" />
                  <span className="hidden sm:inline">Light</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Optional Non-Intrusive Daily Study Reminder */}
      {reminderBanner && (
        <div className="bg-[var(--signova-surface)] border-b border-[var(--signova-border)] px-4 py-2.5">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-4 text-xs sm:text-sm">
            <p className="font-medium">{reminderBanner}</p>
            <button
              type="button"
              onClick={onDismissReminder}
              className="min-h-[36px] px-3 rounded-lg text-xs font-semibold text-[var(--signova-primary)] hover:underline whitespace-nowrap shrink-0"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Main Content Canvas */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-6 pb-24 md:pb-12">
        {children}
      </main>

      {/* Mobile Fixed 5-Tab Bottom Bar (Stays <= 15% of viewport height) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-[var(--signova-card)]/95 backdrop-blur-md border-t border-[var(--signova-border)] grid grid-cols-5 items-center"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
                active ? 'text-[var(--signova-primary)]' : 'text-[var(--signova-muted)]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-semibold tracking-tight">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
