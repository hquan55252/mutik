/**
 * Playback Controller — single source of truth for audio state.
 *
 * Architecture:
 *
 *   ┌──────────────┐     ┌──────────────────────┐     ┌──────────────────────┐
 *   │  Component   │────>│   useAudioPlayer()   │────>│  PlaybackController  │
 *   │  (SwipeCard, │     │  (hook — bridge)     │     │  (this file)         │
 *   │   MiniPlayer,│<────│                      │<────│                      │
 *   │   FullPlayer)│     │  writes to store     │     │  delegates to engine │
 *   └──────────────┘     └──────────────────────┘     └──────────┬───────────┘
 *          ↑                      │                              │
 *          └── reads from ────────┘                              │
 *                                                    ┌───────────▼───────────┐
 *                                                    │   PlaybackEngine      │
 *                                                    │ ┌───────────────────┐ │
 *                                                    │ │ MockPlaybackEngine│ │  ← active (demo)
 *                                                    │ └───────────────────┘ │
 *                                                    │ ┌───────────────────┐ │
 *                                                    │ │HtmlAudioEngine   │ │  ← ready for real audio
 *                                                    │ └───────────────────┘ │
 *                                                    └───────────────────────┘
 *
 * Engine abstraction:
 *   - MockPlaybackEngine:      timer-based simulation (current demo behaviour)
 *   - HtmlAudioPlaybackEngine: real HTMLAudioElement with full event wiring
 *
 * Switching engines:
 *   Change ACTIVE_ENGINE below from "mock" to "html-audio" when the backend
 *   delivers real audio URLs. Everything else stays the same.
 *
 * Rules:
 *   1. Only ONE active playback session exists at a time.
 *   2. The controller is a singleton.
 *   3. Components never read controller state directly; they read the Zustand store.
 *   4. Components never call controller methods directly; they call useAudioPlayer.
 *
 * ─── Assumptions for real-audio integration ─────────────────────────
 *
 *   A1. previewUrl points to a publicly accessible audio file (MP3/AAC/OGG)
 *       that covers at least the [snippetStart, snippetEnd] range.
 *       Spotify 30 s preview URLs satisfy this today.
 *
 *   A2. fullUrl points to a full-length audio file. If the track is
 *       rights-protected, fullUrl should be null and hasFullTrack false.
 *       The controller will emit "unavailable" status in that case.
 *
 *   A3. Snippet boundaries (snippetStart / snippetEnd) are accurate
 *       relative to the actual audio file. If the preview URL is a
 *       pre-trimmed 30 s clip, snippetStart should be 0 and snippetEnd
 *       should equal the clip length.
 *
 *   A4. Audio files support HTTP Range requests so the browser can seek
 *       without downloading the entire file.
 *
 *   A5. CORS headers allow the app's origin to fetch the audio.
 *
 *   A6. The app is served over HTTPS in production so that
 *       autoplay-policy restrictions are minimised.
 */

import type {
  PlaybackMode,
  PlaybackStatus,
  PlaybackProgress,
  PlaybackSource,
  PlaybackEngineType,
} from "@/types/playback";
import type { Song } from "@/types/song";
import type { PlaybackEngine, PlaybackEngineDelegate } from "./engines/types";
import { MockPlaybackEngine } from "./engines/mock-engine";
import { HtmlAudioPlaybackEngine } from "./engines/html-audio-engine";

// ─── Engine selection ──────────────────────────────────────────────
// "html-audio" uses real HTMLAudioElement for playable provider URLs.
// "mock" uses timer simulation (no real audio). Useful for UI-only dev.
const ACTIVE_ENGINE: PlaybackEngineType = "html-audio";

// ─── Callback types (unchanged from previous API) ─────────────────
type ProgressCallback = (progress: PlaybackProgress) => void;
type StatusCallback = (status: PlaybackStatus) => void;
type SongChangeCallback = (song: Song | null, mode: PlaybackMode, source: PlaybackSource) => void;

export class PlaybackController implements PlaybackEngineDelegate {
  // ─── Session state ─────────────────────────────────────────────────
  private song: Song | null = null;
  private mode: PlaybackMode = "preview";
  private source: PlaybackSource = "forYou";
  private status: PlaybackStatus = "idle";
  private currentTimeMs = 0;
  private durationMs = 0;
  private snippetStartMs = 0;
  private snippetEndMs = 0;
  private loopSnippet = false;

  // ─── Engine ────────────────────────────────────────────────────────
  private engine: PlaybackEngine;
  private volume = 1;

  // ─── External subscribers (PlaybackBridge) ─────────────────────────
  private onProgress: ProgressCallback | null = null;
  private onStatus: StatusCallback | null = null;
  private onSongChange: SongChangeCallback | null = null;

  constructor() {
    // Engine selection
    if (ACTIVE_ENGINE === "html-audio" && typeof window !== "undefined") {
      this.engine = new HtmlAudioPlaybackEngine(this);
    } else {
      this.engine = new MockPlaybackEngine(this);
    }

    if (typeof window !== "undefined") {
      const savedVol = localStorage.getItem("mutik-volume");
      if (savedVol) {
        this.volume = parseFloat(savedVol);
      }
    }
  }

  // ═══════════════════════════════════════════════════════════════════
  //  PlaybackEngineDelegate — the engine calls these
  // ═══════════════════════════════════════════════════════════════════

  onEngineReady(): void {
    if (this.status === "loading") {
      this.emitStatus("playing");
      this.engine.play();
    }
    this.engine.setVolume(this.volume);
  }

  onEngineTimeUpdate(elapsedMs: number): void {
    this.currentTimeMs = Math.max(0, Math.min(elapsedMs, this.durationMs));
    this.emitProgress();

    // Snippet boundary enforcement — essential for real audio in preview
    // mode where the audio file extends past the snippet window.
    if (this.durationMs > 0 && this.currentTimeMs >= this.durationMs) {
      this.handlePlaybackReachedEnd();
    }
  }

  onEngineEnded(): void {
    this.handlePlaybackReachedEnd();
  }

  onEngineBuffering(): void {
    if (this.status === "playing") {
      this.emitStatus("loading");
    }
  }

  onEngineError(detail?: string): void {
    if (detail === "no_source") {
      this.emitStatus("unavailable");
    } else {
      console.warn("[PlaybackController] engine error:", detail);
      this.emitStatus("error");
    }
  }

  // ═══════════════════════════════════════════════════════════════════
  //  Subscription — used exclusively by PlaybackBridge
  // ═══════════════════════════════════════════════════════════════════

  subscribe(
    onProgress: ProgressCallback,
    onStatus: StatusCallback,
    onSongChange: SongChangeCallback,
  ) {
    this.onProgress = onProgress;
    this.onStatus = onStatus;
    this.onSongChange = onSongChange;
  }

  unsubscribe() {
    this.onProgress = null;
    this.onStatus = null;
    this.onSongChange = null;
  }

  // ═══════════════════════════════════════════════════════════════════
  //  Public API — called by useAudioPlayer hook
  // ═══════════════════════════════════════════════════════════════════

  /**
   * Load and start playing a song.
   *
   * Same-song / same-mode is a no-op (call togglePlay / play instead).
   * Always stops any previous session first.
   */
  load(song: Song, mode: PlaybackMode = "preview", source: PlaybackSource = "forYou") {
    if (
      this.song?.id === song.id &&
      this.mode === mode &&
      this.status !== "error" &&
      this.status !== "unavailable"
    ) {
      if (this.status === "paused" || this.status === "ended") {
        this.play();
      }
      return;
    }

    this.stopInternal();

    this.song = song;
    this.mode = mode;
    this.source = source;
    this.loopSnippet = mode === "preview";

    if (mode === "preview") {
      this.snippetStartMs = song.snippetStart * 1000;
      this.snippetEndMs = song.snippetEnd * 1000;
      this.durationMs = (song.snippetEnd - song.snippetStart) * 1000;
    } else {
      this.snippetStartMs = 0;
      this.snippetEndMs = song.duration * 1000;
      this.durationMs = song.duration * 1000;
    }

    this.currentTimeMs = 0;
    this.emitStatus("loading");
    this.onSongChange?.(song, mode, source);

    const src = mode === "preview" ? song.previewUrl : song.fullUrl;
    this.engine.load({
      src,
      startTimeMs: mode === "preview" ? this.snippetStartMs : 0,
      durationMs: this.durationMs,
    });
    // If the engine synchronously errored (e.g. HtmlAudio with no src),
    // status is already set to "unavailable" / "error" by onEngineError.
  }

  /**
   * Transition from snippet → full mode for the currently loaded song.
   * Preserves playback position proportionally.
   */
  transitionToFull() {
    if (!this.song || this.mode === "full") return;

    const song = this.song;
    const wasPlaying = this.status === "playing";
    const progressPercent = this.durationMs > 0 ? this.currentTimeMs / this.durationMs : 0;

    this.engine.stop();

    this.mode = "full";
    this.loopSnippet = false;
    this.snippetStartMs = 0;
    this.snippetEndMs = song.duration * 1000;
    this.durationMs = song.duration * 1000;
    this.currentTimeMs = Math.min(
      song.snippetStart * 1000 + progressPercent * (song.snippetEnd - song.snippetStart) * 1000,
      this.durationMs,
    );

    this.onSongChange?.(song, "full", this.source);

    const src = song.fullUrl;
    this.engine.load({
      src,
      startTimeMs: 0,
      durationMs: this.durationMs,
    });

    // If the engine rejected the source (real audio + no URL), bail out.
    if (this.status === "unavailable" || this.status === "error") {
      this.emitProgress();
      return;
    }

    this.engine.seekTo(this.currentTimeMs);
    this.emitProgress();

    if (wasPlaying) {
      this.emitStatus("playing");
      this.engine.play();
    } else {
      this.emitStatus("paused");
    }
  }

  play() {
    if (!this.song) return;
    if (this.status === "ended") {
      this.currentTimeMs = 0;
      this.engine.seekTo(0);
    }
    this.emitStatus("playing");
    this.engine.play();
  }

  pause() {
    this.emitStatus("paused");
    this.engine.pause();
  }

  togglePlay() {
    if (this.status === "playing") this.pause();
    else this.play();
  }

  seek(percent: number) {
    const clamped = Math.max(0, Math.min(100, percent));
    this.currentTimeMs = (clamped / 100) * this.durationMs;
    this.engine.seekTo(this.currentTimeMs);
    this.emitProgress();
  }

  stop() {
    this.stopInternal();
    this.onSongChange?.(null, "preview", "forYou");
  }

  setVolume(volume: number) {
    this.volume = Math.max(0, Math.min(1, volume));
    this.engine.setVolume(this.volume);

    if (typeof window !== "undefined") {
      localStorage.setItem("mutik-volume", this.volume.toString());
    }

    // Attempt to notify store bridge indirectly (if hooked up)
    // Normally hooks read store, we just rely on useAudioPlayer passing it if needed,
    // actually we can just manually dispatch to the store right here since the controller is a singleton
    // but the store is client-side. The hook `useAudioPlayer` will just call store.
  }

  // ═══════════════════════════════════════════════════════════════════
  //  Getters — used by hook bridge, not by components
  // ═══════════════════════════════════════════════════════════════════

  getCurrentSong() { return this.song; }
  getStatus() { return this.status; }
  getMode() { return this.mode; }
  getSource() { return this.source; }
  getProgress(): PlaybackProgress {
    return {
      currentTimeMs: this.currentTimeMs,
      durationMs: this.durationMs,
      percent: this.durationMs > 0 ? (this.currentTimeMs / this.durationMs) * 100 : 0,
      snippetStartMs: this.snippetStartMs,
      snippetEndMs: this.snippetEndMs,
    };
  }

  // ═══════════════════════════════════════════════════════════════════
  //  Internal
  // ═══════════════════════════════════════════════════════════════════

  private stopInternal() {
    this.engine.stop();
    this.song = null;
    this.currentTimeMs = 0;
    this.durationMs = 0;
    this.emitStatus("idle");
  }

  /**
   * Shared end-of-segment handler used by both onEngineTimeUpdate
   * (snippet boundary enforcement) and onEngineEnded (natural end).
   */
  private handlePlaybackReachedEnd() {
    if (this.status === "ended") return;

    this.currentTimeMs = this.durationMs;
    this.emitProgress();

    if (this.loopSnippet) {
      this.currentTimeMs = 0;
      this.engine.seekTo(0);
      this.emitProgress();
      this.engine.play();
    } else {
      this.engine.pause();
      this.emitStatus("ended");
    }
  }

  private emitStatus(status: PlaybackStatus) {
    this.status = status;
    this.onStatus?.(status);
  }

  private emitProgress() {
    this.onProgress?.({
      currentTimeMs: this.currentTimeMs,
      durationMs: this.durationMs,
      percent: this.durationMs > 0 ? (this.currentTimeMs / this.durationMs) * 100 : 0,
      snippetStartMs: this.snippetStartMs,
      snippetEndMs: this.snippetEndMs,
    });
  }
}

// Singleton — one controller for the entire app
export const playbackController = new PlaybackController();
