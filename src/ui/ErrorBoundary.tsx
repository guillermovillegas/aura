import { Component, type ReactNode } from 'react';

type State = { error: Error | null };

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: unknown) {
    console.error('Aura error boundary:', error, info);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-bg-0 p-8">
        <div className="max-w-lg w-full bg-bg-1 border border-accent-bad rounded p-5">
          <h3 className="text-sm font-semibold text-accent-bad mb-2">Something went wrong</h3>
          <pre className="text-2xs text-text-3 whitespace-pre-wrap break-all bg-bg-3 p-3 rounded">
            {this.state.error.message}
          </pre>
          <button
            onClick={() => location.reload()}
            className="mt-4 px-3 py-1.5 bg-accent text-black rounded text-xs font-semibold"
          >
            Reload
          </button>
        </div>
      </div>
    );
  }
}
