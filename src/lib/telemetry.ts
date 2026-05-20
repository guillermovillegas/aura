/**
 * Vendor-agnostic telemetry / crash-reporting adapter.
 *
 * The app never depends on a specific vendor (Sentry, PostHog, Logflare, ...).
 * Instead, the app dispatches `TelemetryEvent`s to whatever `TelemetryAdapter`
 * is currently active. The active adapter is selected at startup based on the
 * user's opt-in setting and (optionally) a DSN.
 *
 * To wire a real vendor: write a 30-line adapter implementing `TelemetryAdapter`
 * and call `setTelemetry(adapter)` once the user has opted in.
 */

export type TelemetryEvent =
  | { kind: 'error'; error: unknown; context?: Record<string, unknown> }
  | { kind: 'event'; name: string; props?: Record<string, unknown> };

export interface TelemetryAdapter {
  init(opts: { dsn?: string; environment?: string }): Promise<void>;
  capture(event: TelemetryEvent): void;
  flush(): Promise<void>;
}

/** Default adapter when telemetry is disabled. Does nothing, never throws. */
export class NoopAdapter implements TelemetryAdapter {
  async init(_opts: { dsn?: string; environment?: string }): Promise<void> {
    // intentionally empty
  }
  capture(_event: TelemetryEvent): void {
    // intentionally empty
  }
  async flush(): Promise<void> {
    // intentionally empty
  }
}

/**
 * Used in dev or when opt-in is on but no DSN is configured.
 * Mirrors events to the developer console.
 */
export class ConsoleAdapter implements TelemetryAdapter {
  private environment: string | undefined;

  async init(opts: { dsn?: string; environment?: string }): Promise<void> {
    this.environment = opts.environment;
  }

  capture(event: TelemetryEvent): void {
    const env = this.environment ? `[${this.environment}]` : '[telemetry]';
    if (event.kind === 'error') {
      console.error(`${env} error`, event.error, event.context ?? {});
    } else {
      console.info(`${env} event`, event.name, event.props ?? {});
    }
  }

  async flush(): Promise<void> {
    // console flushes synchronously
  }
}

let active: TelemetryAdapter = new NoopAdapter();

export function getTelemetry(): TelemetryAdapter {
  return active;
}

export function setTelemetry(adapter: TelemetryAdapter): void {
  active = adapter;
}

export function captureError(error: unknown, context?: Record<string, unknown>): void {
  const event: TelemetryEvent =
    context !== undefined ? { kind: 'error', error, context } : { kind: 'error', error };
  active.capture(event);
}

export function captureEvent(name: string, props?: Record<string, unknown>): void {
  const event: TelemetryEvent =
    props !== undefined ? { kind: 'event', name, props } : { kind: 'event', name };
  active.capture(event);
}

/**
 * Pick the right adapter for the user's settings. Real vendor adapters can
 * replace this by importing the vendor SDK and calling `setTelemetry()` with
 * a custom implementation; this helper exists so the bare app can self-select
 * a sensible default without any third-party deps.
 */
export function selectAdapter(opts: { enabled: boolean; dsn: string }): {
  adapter: TelemetryAdapter;
  note: string;
} {
  if (!opts.enabled) {
    return { adapter: new NoopAdapter(), note: 'telemetry disabled' };
  }
  if (opts.dsn) {
    return {
      adapter: new ConsoleAdapter(),
      note: `TODO(2026-05-20): ConsoleAdapter is a stub — replace with a real Sentry/PostHog adapter wired to ${opts.dsn}.`,
    };
  }
  return { adapter: new ConsoleAdapter(), note: 'telemetry enabled (console, no DSN)' };
}
