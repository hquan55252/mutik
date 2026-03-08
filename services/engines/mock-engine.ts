import type { PlaybackEngine, PlaybackEngineDelegate, EngineLoadConfig } from "./types";

const TICK_MS = 100;
const READY_DELAY_MS = 80;

/**
 * Timer-driven playback simulation.
 *
 * Ticks currentMs from 0 → durationMs at TICK_MS intervals.
 * Fires onEngineTimeUpdate every tick and onEngineEnded when done.
 * The `src` field in EngineLoadConfig is intentionally ignored —
 * no network request or real audio element is involved.
 */
export class MockPlaybackEngine implements PlaybackEngine {
  private delegate: PlaybackEngineDelegate;
  private timer: ReturnType<typeof setInterval> | null = null;
  private readyTimeout: ReturnType<typeof setTimeout> | null = null;
  private currentMs = 0;
  private durationMs = 0;

  constructor(delegate: PlaybackEngineDelegate) {
    this.delegate = delegate;
  }

  load(config: EngineLoadConfig) {
    this.stop();
    this.durationMs = config.durationMs;
    this.currentMs = 0;

    this.readyTimeout = setTimeout(() => {
      this.readyTimeout = null;
      this.delegate.onEngineReady();
    }, READY_DELAY_MS);
  }

  play() {
    this.clearTimer();
    this.timer = setInterval(() => {
      this.currentMs = Math.min(this.currentMs + TICK_MS, this.durationMs);

      if (this.currentMs >= this.durationMs) {
        this.clearTimer();
        this.delegate.onEngineEnded();
        return;
      }

      this.delegate.onEngineTimeUpdate(this.currentMs);
    }, TICK_MS);
  }

  pause() {
    this.clearTimer();
  }

  seekTo(elapsedMs: number) {
    this.currentMs = Math.max(0, Math.min(elapsedMs, this.durationMs));
    this.delegate.onEngineTimeUpdate(this.currentMs);
  }

  setVolume(volume: number) {
    // no-op for mock engine
  }

  stop() {
    this.clearTimer();
    this.clearReady();
    this.currentMs = 0;
    this.durationMs = 0;
  }

  destroy() {
    this.stop();
  }

  private clearTimer() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private clearReady() {
    if (this.readyTimeout) {
      clearTimeout(this.readyTimeout);
      this.readyTimeout = null;
    }
  }
}
