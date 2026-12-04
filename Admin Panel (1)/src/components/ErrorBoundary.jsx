import { Component } from 'react';

/**
 * Catches render errors in admin routes and shows a recoverable fallback.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[40vh] flex flex-col items-center justify-center gap-4 px-6 text-center">
          <h2 className="text-lg font-bold text-[var(--foreground)]">Something went wrong</h2>
          <p className="text-sm text-[var(--muted-foreground)] max-w-md">
            {this.state.error?.message ?? 'An unexpected error occurred in this view.'}
          </p>
          <button
            type="button"
            onClick={this.handleRetry}
            className="px-4 py-2 bg-theme-500 text-white text-sm font-bold rounded-lg"
          >
            Try again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
