/**
 * PlaybackEngine abstraction layer.
 *
 * Engines handle the raw mechanics of playing audio (or simulating it).
 * They report events back to the controller via PlaybackEngineDelegate.
 * The controller owns all business logic: snippet boundaries, looping,
 * mode transitions, and store synchronisation.
 *
 * Two implementations exist:
 *   - MockPlaybackEngine:      timer-driven simulation (no real audio)
 *   - HtmlAudioPlaybackEngine: real HTMLAudioElement with full event wiring
 */

export interface EngineLoadConfig {
  /** Audio source URL. Ignored by MockPlaybackEngine. */
  src?: string | null;
  /**
   * Absolute offset (ms) into the audio file where playback begins.
   * For preview mode this equals snippetStartMs; for full mode it's 0.
   * The engine uses this as its internal origin so that elapsed time
   * reported via onEngineTimeUpdate is always 0-based.
   */
  startTimeMs: number;
  /** Total playback length (ms) for this session. */
  durationMs: number;
}

export interface PlaybackEngineDelegate {
  /** Audio is ready to play (mock: after simulated delay, real: canplay). */
  onEngineReady(): void;
  /** Elapsed time (ms, 0-based from startTimeMs) changed. */
  onEngineTimeUpdate(elapsedMs: number): void;
  /** Playback reached its natural end. */
  onEngineEnded(): void;
  /** Audio is stalled / buffering. */
  onEngineBuffering(): void;
  /** Unrecoverable playback error. */
  onEngineError(detail?: string): void;
}

export interface PlaybackEngine {
  load(config: EngineLoadConfig): void;
  play(): void;
  pause(): void;
  /** Seek to an elapsed offset (ms, 0-based). */
  seekTo(elapsedMs: number): void;
  /** Set playback volume (0-1). */
  setVolume(volume: number): void;
  /** Stop playback and release resources. */
  stop(): void;
  /** Permanent teardown (app unmount). */
  destroy(): void;
}
