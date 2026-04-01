import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[ErrorBoundary]", error, info.componentStack);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <div className="flex min-h-[200px] flex-col items-center justify-center gap-4 rounded-2xl border border-lego-border bg-lego-surface p-8 text-center">
          <div className="text-3xl">⚠️</div>
          <h2 className="text-lg font-semibold text-lego-text">
            Something went wrong
          </h2>
          {this.state.error && (
            <p className="max-w-md font-mono text-sm text-lego-text-dim">
              {this.state.error.message}
            </p>
          )}
          <button
            type="button"
            onClick={this.handleRetry}
            className="rounded-2xl bg-lego-blue px-6 py-2 text-sm font-medium text-white transition hover:brightness-110"
          >
            Retry
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
