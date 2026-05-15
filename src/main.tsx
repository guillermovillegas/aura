import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import { ErrorBoundary } from '@/ui/ErrorBoundary';
import { useSettings } from '@/state/settings';
import { captureError, selectAdapter, setTelemetry } from '@/lib/telemetry';

function bootTelemetry() {
  const { telemetryEnabled, telemetryDsn } = useSettings.getState();
  const { adapter, note } = selectAdapter({ enabled: telemetryEnabled, dsn: telemetryDsn });
  if (telemetryEnabled) {
    console.info(`[telemetry] ${note}`);
  }
  const initOpts: { dsn?: string; environment?: string } = { environment: import.meta.env.MODE };
  if (telemetryDsn) initOpts.dsn = telemetryDsn;
  void adapter.init(initOpts);
  setTelemetry(adapter);

  window.addEventListener('unhandledrejection', (e) => {
    captureError(e.reason, { source: 'unhandledrejection' });
  });
  window.addEventListener('error', (e) => {
    captureError(e.error, { source: 'window.error', message: e.message });
  });
}

bootTelemetry();

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>,
);
