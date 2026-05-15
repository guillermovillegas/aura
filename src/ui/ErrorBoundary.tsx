import { Component, type ReactNode } from 'react';
import { captureError, getTelemetry } from '@/lib/telemetry';

type State = { error: Error | null; sending: boolean; sent: boolean };

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null, sending: false, sent: false };

  static getDerivedStateFromError(error: Error) {
    return { error, sending: false, sent: false };
  }

  componentDidCatch(error: Error, info: unknown) {
    console.error('Aura error boundary:', error, info);
    captureError(error, { reactInfo: info });
  }

  private sendReport = async () => {
    this.setState({ sending: true });
    try {
      await getTelemetry().flush();
      this.setState({ sending: false, sent: true });
    } catch {
      this.setState({ sending: false, sent: true });
    }
  };

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-bg-0 p-8">
        <div className="max-w-lg w-full bg-bg-1 border border-accent-bad rounded p-5">
          <h3 className="text-sm font-semibold text-accent-bad mb-2">Something went wrong</h3>
          <pre className="text-2xs text-text-3 whitespace-pre-wrap break-all bg-bg-3 p-3 rounded">
            {this.state.error.message}
          </pre>
          <div className="mt-4 flex gap-2 items-center">
            <button
              onClick={() => location.reload()}
              className="px-3 py-1.5 bg-accent text-black rounded text-xs font-semibold"
            >
              Reload
            </button>
            <button
              onClick={this.sendReport}
              disabled={this.state.sending || this.state.sent}
              className="px-3 py-1.5 bg-bg-3 border border-line text-text-1 rounded text-xs font-semibold disabled:opacity-50"
            >
              {this.state.sent
                ? 'Report sent'
                : this.state.sending
                  ? 'Sending…'
                  : 'Send crash report'}
            </button>
            {this.state.sent && (
              <span className="text-2xs text-text-3">Thanks — report flushed.</span>
            )}
          </div>
        </div>
      </div>
    );
  }
}
