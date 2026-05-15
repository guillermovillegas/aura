import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import {
  NoopAdapter,
  ConsoleAdapter,
  getTelemetry,
  setTelemetry,
  captureError,
  captureEvent,
  selectAdapter,
  type TelemetryAdapter,
  type TelemetryEvent,
} from '@/lib/telemetry';

class RecordingAdapter implements TelemetryAdapter {
  events: TelemetryEvent[] = [];
  async init(): Promise<void> {}
  capture(event: TelemetryEvent): void {
    this.events.push(event);
  }
  async flush(): Promise<void> {}
}

describe('telemetry', () => {
  beforeEach(() => {
    setTelemetry(new NoopAdapter());
  });

  describe('NoopAdapter', () => {
    it('does nothing and never throws', async () => {
      const a = new NoopAdapter();
      await expect(a.init({})).resolves.toBeUndefined();
      expect(() => a.capture({ kind: 'error', error: new Error('x') })).not.toThrow();
      expect(() => a.capture({ kind: 'event', name: 'y' })).not.toThrow();
      await expect(a.flush()).resolves.toBeUndefined();
    });
  });

  describe('ConsoleAdapter', () => {
    let errSpy: ReturnType<typeof vi.spyOn>;
    let infoSpy: ReturnType<typeof vi.spyOn>;

    beforeEach(() => {
      errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      infoSpy = vi.spyOn(console, 'info').mockImplementation(() => {});
    });

    afterEach(() => {
      errSpy.mockRestore();
      infoSpy.mockRestore();
    });

    it('logs errors to console.error', async () => {
      const a = new ConsoleAdapter();
      await a.init({ environment: 'test' });
      const err = new Error('boom');
      a.capture({ kind: 'error', error: err, context: { extra: 1 } });
      expect(errSpy).toHaveBeenCalledTimes(1);
      const args = errSpy.mock.calls[0]!;
      expect(args[1]).toBe(err);
      expect(args[2]).toEqual({ extra: 1 });
    });

    it('logs events to console.info', async () => {
      const a = new ConsoleAdapter();
      await a.init({});
      a.capture({ kind: 'event', name: 'opened', props: { a: 2 } });
      expect(infoSpy).toHaveBeenCalledTimes(1);
      const args = infoSpy.mock.calls[0]!;
      expect(args[1]).toBe('opened');
      expect(args[2]).toEqual({ a: 2 });
    });
  });

  describe('get/setTelemetry', () => {
    it('round-trips the active adapter', () => {
      const a = new RecordingAdapter();
      setTelemetry(a);
      expect(getTelemetry()).toBe(a);
    });
  });

  describe('captureError / captureEvent', () => {
    it('captureError forwards to active adapter as kind:error', () => {
      const a = new RecordingAdapter();
      setTelemetry(a);
      const err = new Error('oops');
      captureError(err, { reactInfo: { componentStack: 'X' } });
      expect(a.events).toHaveLength(1);
      const ev = a.events[0]!;
      expect(ev.kind).toBe('error');
      if (ev.kind === 'error') {
        expect(ev.error).toBe(err);
        expect(ev.context).toEqual({ reactInfo: { componentStack: 'X' } });
      }
    });

    it('captureError without context emits no context key', () => {
      const a = new RecordingAdapter();
      setTelemetry(a);
      captureError(new Error('e'));
      const ev = a.events[0]!;
      expect(ev.kind).toBe('error');
      if (ev.kind === 'error') {
        expect(ev.context).toBeUndefined();
      }
    });

    it('captureEvent forwards to active adapter as kind:event', () => {
      const a = new RecordingAdapter();
      setTelemetry(a);
      captureEvent('clicked', { id: 'x' });
      const ev = a.events[0]!;
      expect(ev.kind).toBe('event');
      if (ev.kind === 'event') {
        expect(ev.name).toBe('clicked');
        expect(ev.props).toEqual({ id: 'x' });
      }
    });
  });

  describe('selectAdapter', () => {
    it('returns NoopAdapter when disabled', () => {
      const { adapter } = selectAdapter({ enabled: false, dsn: '' });
      expect(adapter).toBeInstanceOf(NoopAdapter);
    });

    it('returns NoopAdapter when disabled even with a dsn set', () => {
      const { adapter } = selectAdapter({ enabled: false, dsn: 'https://x@example/1' });
      expect(adapter).toBeInstanceOf(NoopAdapter);
    });

    it('returns ConsoleAdapter with a TODO note when enabled + dsn', () => {
      const { adapter, note } = selectAdapter({
        enabled: true,
        dsn: 'https://x@example/1',
      });
      expect(adapter).toBeInstanceOf(ConsoleAdapter);
      expect(note).toContain('TODO');
      expect(note).toContain('Sentry');
      expect(note).toContain('https://x@example/1');
    });

    it('returns ConsoleAdapter when enabled but no dsn', () => {
      const { adapter } = selectAdapter({ enabled: true, dsn: '' });
      expect(adapter).toBeInstanceOf(ConsoleAdapter);
    });
  });
});
