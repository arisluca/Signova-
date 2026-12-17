import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  override componentDidCatch(error: Error): void {
    console.error('Signova ErrorBoundary caught:', error);
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[var(--signova-bg)] text-[var(--signova-text)] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[var(--signova-card)] border border-[var(--signova-border)] rounded-3xl p-8 text-center space-y-4">
            <AlertTriangle className="w-10 h-10 text-[var(--signova-coral)] mx-auto" />
            <h1 className="font-display text-2xl font-bold">Something went off course</h1>
            <p className="text-sm text-[var(--signova-muted)] leading-relaxed">
              Your local learning progress is safe. Reload Signova to recover cleanly.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-[48px] px-6 py-2.5 rounded-xl bg-[var(--signova-primary)] text-white text-sm font-semibold inline-flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reload Signova</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
