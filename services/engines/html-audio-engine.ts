import type { PlaybackEngine, PlaybackEngineDelegate, EngineLoadConfig } from "./types";

/**
 * Real HTMLAudioElement engine.
 *
 * Fully wired to native audio events. When ACTIVE_ENGINE in
 * playback-controller.ts is set to "html-audio", this engine drives
 * playback against actual audio URLs (preview snippets or full tracks).
 *
 * Key design decisions:
 *   - startTimeSec is the 0-origin in the audio file. Elapsed time
 *     reported to the delegate is always (audio.currentTime − startTimeSec).
 *   - The delegate (PlaybackController) handles snippet boundary
 *     enforcement, looping, and mode transitions.
 *   - The engine calls audio.load() on teardown to release the network
 *     connection and any buffered data.
 */
export class HtmlAudioPlaybackEngine implements PlaybackEngine {
  private delegate: PlaybackEngineDelegate;
  private audio: HTMLAudioElement;
  private startTimeSec = 0;
  private durationMs = 0;
  private currentVolume = 1;

  constructor(delegate: PlaybackEngineDelegate) {
    this.delegate = delegate;
    this.audio = new Audio();
    this.audio.preload = "auto";
    this.bindEvents();
  }

  load(config: EngineLoadConfig) {
    this.teardown();

    if (!config.src) {
      this.delegate.onEngineError("no_source");
      return;
    }

    this.startTimeSec = config.startTimeMs / 1000;
    this.durationMs = config.durationMs;

    this.audio.volume = this.currentVolume;
    this.audio.src = config.src;
    this.audio.load();

    if (this.startTimeSec > 0) {
      this.audio.currentTime = this.startTimeSec;
    }
    
    // Attempt to start playback immediately to improve start time latency
    // and bind to user interaction context. It may throw NotAllowedError if locked.
    this.audio.play().catch(() => {
      // We ignore this here because `onCanPlay` -> `onEngineReady` will safely
      // retry playback and handle the autoplay block properly via the controller.
    });
  }

  play() {
    this.audio.play().catch((e: DOMException) => {
      if (e.name === "NotAllowedError") {
        this.delegate.onEngineError("autoplay_blocked");
      } else {
        this.delegate.onEngineError(`play_failed: ${e.message}`);
      }
    });
  }

  pause() {
    this.audio.pause();
  }

  seekTo(elapsedMs: number) {
    const clamped = Math.max(0, Math.min(elapsedMs, this.durationMs));
    this.audio.currentTime = this.startTimeSec + clamped / 1000;
    this.delegate.onEngineTimeUpdate(clamped);
  }

  setVolume(volume: number) {
    this.currentVolume = Math.max(0, Math.min(1, volume));
    this.audio.volume = this.currentVolume;
  }

  stop() {
    this.teardown();
  }

  destroy() {
    this.teardown();
    this.unbindEvents();
    this.audio.src = "";
    this.audio.load();
  }

  // ─── Native event handlers ──────────────────────────────────────

  private bindEvents() {
    this.audio.addEventListener("loadedmetadata", this.onLoadedMetadata);
    this.audio.addEventListener("canplay", this.onCanPlay);
    this.audio.addEventListener("timeupdate", this.onTimeUpdate);
    this.audio.addEventListener("ended", this.onEnded);
    this.audio.addEventListener("waiting", this.onWaiting);
    this.audio.addEventListener("error", this.onError);
  }

  private unbindEvents() {
    this.audio.removeEventListener("loadedmetadata", this.onLoadedMetadata);
    this.audio.removeEventListener("canplay", this.onCanPlay);
    this.audio.removeEventListener("timeupdate", this.onTimeUpdate);
    this.audio.removeEventListener("ended", this.onEnded);
    this.audio.removeEventListener("waiting", this.onWaiting);
    this.audio.removeEventListener("error", this.onError);
  }

  private teardown() {
    this.audio.pause();
    this.startTimeSec = 0;
    this.durationMs = 0;
  }

  private onLoadedMetadata = () => {
    // audio.duration is now valid — could cross-check with config.durationMs.
    // Seek to start position if it wasn't applied before metadata loaded.
    if (this.startTimeSec > 0 && this.audio.currentTime < this.startTimeSec) {
      this.audio.currentTime = this.startTimeSec;
    }
  };

  private onCanPlay = () => {
    this.delegate.onEngineReady();
  };

  private onTimeUpdate = () => {
    const elapsed = (this.audio.currentTime - this.startTimeSec) * 1000;
    this.delegate.onEngineTimeUpdate(Math.max(0, elapsed));
  };

  private onEnded = () => {
    this.delegate.onEngineEnded();
  };

  private onWaiting = () => {
    this.delegate.onEngineBuffering();
  };

  private onError = () => {
    const mediaError = this.audio.error;
    const code = mediaError?.code;
    const msg = mediaError?.message;
    this.delegate.onEngineError(
      `media_error_${code ?? "unknown"}${msg ? `: ${msg}` : ""}`,
    );
  };
}
