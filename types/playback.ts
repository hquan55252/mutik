/**
 * Playback Domain Types
 *
 * Separates the concept of audio playback from UI state.
 * The playback engine owns these types; UI components
 * subscribe to them through the player store / hook.
 */

export type PlaybackMode = "preview" | "full";
export type PlaybackSource = "forYou" | "following" | "search" | "library" | "direct";

export type PlaybackStatus =
  | "idle"          // nothing loaded
  | "loading"       // audio source is buffering
  | "playing"       // actively playing
  | "paused"        // user-paused
  | "ended"         // track finished naturally
  | "error"         // audio load/play error
  | "unavailable";  // no audio source exists for requested mode

export type PlaybackEngineType = "mock" | "html-audio";

export interface PlaybackContext {
  songId: string;
  mode: PlaybackMode;
  source: PlaybackSource;
}

export interface PlaybackProgress {
  currentTimeMs: number;
  durationMs: number;
  percent: number;           // 0–100
  snippetStartMs: number;
  snippetEndMs: number;
}

/**
 * Summarises whether a song has playable audio for each mode.
 * UI components can use this to show/hide controls proactively.
 */
export interface AudioAvailability {
  canPreview: boolean;
  canPlayFull: boolean;
}

export interface PlaybackQueue {
  items: QueueEntry[];
  currentIndex: number;
}

export interface QueueEntry {
  songId: string;
  source: PlaybackSource;
}
