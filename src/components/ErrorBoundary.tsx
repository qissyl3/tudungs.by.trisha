import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: null,
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected application error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      let displayDetail = this.state.errorMessage;
      try {
        if (displayDetail?.startsWith('{')) {
          const parsed = JSON.parse(displayDetail) as { error?: string; path?: string; operationType?: string };
          displayDetail = `${parsed.error ?? 'Permission or database error'} (${parsed.operationType ?? 'op'} on ${parsed.path ?? 'unknown'})`;
        }
      } catch {
        // leave original string
      }

      return (
        <div className="min-h-screen trisha-canvas-bg flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#F1C6D8] rounded-xl p-8 space-y-4 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#BA3E75]">
              Workspace Notice
            </p>
            <h1 className="font-display text-3xl text-[#2D1D24]">
              Unable to complete workspace action
            </h1>
            <p className="text-sm text-[#5C3F4C] leading-relaxed">{displayDetail}</p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, errorMessage: null });
                window.location.reload();
              }}
              className="px-5 py-2.5 text-xs font-semibold bg-[#D1568C] hover:bg-[#BA3E75] text-white rounded-md cursor-pointer"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
